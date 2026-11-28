'use server';

import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { prisma } from '@/lib/db';
import {
  checkLoginThrottle, clearLoginThrottle, createSession, destroySession, getSessionUser,
  hashPassword, hashToken, newToken, ownerEmails, verifyPassword,
} from '@/lib/auth';
import { emailSchema, firstError, formToObject, loginSchema, passwordSchema, registerSchema } from '@/lib/validation';
import { audit } from '@/lib/audit';
import { sendEmail, smtpConfigured } from '@/lib/email';
import { notify } from '@/lib/notify';

const safeNext = (value: FormDataEntryValue | null): string => {
  const next = typeof value === 'string' ? value : '';
  return next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
};

function fail(path: string, message: string, extra = ''): never {
  redirect(`${path}${path.includes('?') ? '&' : '?'}error=${encodeURIComponent(message)}${extra}`);
}

export async function registerAction(formData: FormData): Promise<void> {
  const raw = formToObject(formData);
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) fail('/register', firstError(parsed.error));

  const { name, email, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) fail('/register', 'That email already has an account. Sign in instead.');

  const role = ownerEmails().includes(email) ? 'ADMIN' : 'USER';
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      role,
      emailVerified: !smtpConfigured(),
      profile: { create: {} },
      subscription: { create: { planCode: 'FREE', status: 'ACTIVE', source: 'DEFAULT' } },
    },
  });

  if (smtpConfigured()) {
    const token = newToken();
    await prisma.passwordReset.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 24 * 3600 * 1000) },
    });
    const base = process.env.APP_URL ?? 'http://localhost:3000';
    await sendEmail({
      to: user.email,
      subject: 'Verify your CAREERX email',
      text: `Welcome to CAREERX, ${name}.\n\nConfirm your email: ${base}/verify-email?token=${token}\n\nThe link expires in 24 hours.`,
    });
  }

  await notify({
    userId: user.id,
    type: 'WELCOME',
    title: 'Welcome to CAREERX',
    body: 'Start with your profile, then build your first CV. The AI assistant is ready when you are.',
    href: '/dashboard/profile',
  });
  await audit({ actorId: user.id, action: 'auth.register', entity: 'User', entityId: user.id, meta: { role } });
  await createSession(user.id);
  redirect('/dashboard?welcome=1');
}

export async function loginAction(formData: FormData): Promise<void> {
  const raw = formToObject(formData);
  const next = safeNext(formData.get('next'));
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) fail('/login', firstError(parsed.error), `&next=${encodeURIComponent(next)}`);

  const { email, password } = parsed.data;
  const hdrs = await headers();
  const ip = (hdrs.get('x-forwarded-for') ?? 'local').split(',')[0]?.trim() || 'local';
  const throttle = checkLoginThrottle(`${ip}:${email}`);
  if (!throttle.ok) fail('/login', `Too many attempts. Try again in ${throttle.retryInMinutes} minutes.`);

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !valid) fail('/login', 'Email or password is incorrect.', `&next=${encodeURIComponent(next)}`);
  if (user.status !== 'ACTIVE') redirect('/suspended');

  clearLoginThrottle(`${ip}:${email}`);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await audit({ actorId: user.id, action: 'auth.login', entity: 'User', entityId: user.id });
  await createSession(user.id);
  redirect(user.role === 'ADMIN' && next === '/dashboard' ? '/admin' : next);
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/login?message=Signed%20out');
}

export async function forgotPasswordAction(formData: FormData): Promise<void> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) fail('/forgot-password', 'Enter a valid email address.');

  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    const token = newToken();
    await prisma.passwordReset.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 2 * 3600 * 1000) },
    });
    const base = process.env.APP_URL ?? 'http://localhost:3000';
    const link = `${base}/reset-password?token=${token}`;
    if (smtpConfigured()) {
      await sendEmail({
        to: user.email,
        subject: 'Reset your CAREERX password',
        text: `Reset your password within 2 hours: ${link}\n\nIf you did not request this, ignore this email.`,
      });
    } else {
      // No SMTP configured: the link is kept in the email log so an administrator
      // can pass it to the account owner through a trusted channel.
      await sendEmail({ to: user.email, subject: 'Reset your CAREERX password', text: `SMTP is not configured. Reset link (admin only): ${link}` });
    }
    await audit({ actorId: user.id, action: 'auth.reset_requested', entity: 'User', entityId: user.id });
  }
  redirect('/forgot-password?message=If%20that%20email%20has%20an%20account%2C%20a%20reset%20link%20was%20created.');
}

export async function resetPasswordAction(formData: FormData): Promise<void> {
  const token = String(formData.get('token') ?? '');
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm') ?? '');
  if (!token) fail('/forgot-password', 'Reset link is missing a token.');
  if (password !== confirm) fail(`/reset-password?token=${encodeURIComponent(token)}`, 'Passwords do not match.');
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) fail(`/reset-password?token=${encodeURIComponent(token)}`, firstError(parsed.error));

  const record = await prisma.passwordReset.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    fail('/forgot-password', 'That reset link is invalid or has expired.');
  }
  const passwordHash = await hashPassword(password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordReset.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.session.deleteMany({ where: { userId: record.userId } }),
  ]);
  await audit({ actorId: record.userId, action: 'auth.password_reset', entity: 'User', entityId: record.userId });
  redirect('/login?message=Password%20updated.%20Sign%20in%20with%20your%20new%20password.');
}

export async function verifyEmailAction(formData: FormData): Promise<void> {
  const token = String(formData.get('token') ?? '');
  if (!token) fail('/verify-email', 'Verification token missing.');
  const record = await prisma.passwordReset.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    fail('/login', 'That verification link is invalid or has expired.');
  }
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { emailVerified: true } }),
    prisma.passwordReset.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);
  redirect('/login?message=Email%20verified.%20Sign%20in%20to%20continue.');
}

export async function changePasswordAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const current = String(formData.get('current') ?? '');
  const next = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm') ?? '');
  if (!(await verifyPassword(current, user.passwordHash))) fail('/dashboard/profile', 'Current password is incorrect.');
  if (next !== confirm) fail('/dashboard/profile', 'New passwords do not match.');
  const parsed = passwordSchema.safeParse(next);
  if (!parsed.success) fail('/dashboard/profile', firstError(parsed.error));
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  await prisma.session.deleteMany({ where: { userId: user.id } });
  await createSession(user.id);
  await audit({ actorId: user.id, action: 'auth.password_changed', entity: 'User', entityId: user.id });
  redirect('/dashboard/profile?message=Password%20changed.%20Other%20sessions%20were%20signed%20out.');
}
