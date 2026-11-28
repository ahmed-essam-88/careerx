import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import type { User } from '@prisma/client';
import { prisma } from './db';

export const SESSION_COOKIE = 'careerx_session';
const SESSION_DAYS = 7;

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 11);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  const hdrs = await headers();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.create({
    data: {
      userId,
      tokenHash: sha256(token),
      userAgent: hdrs.get('user-agent')?.slice(0, 250) ?? null,
      ip: (hdrs.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || null,
      expiresAt,
    },
  });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
  }
  jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return session.user;
}

export async function requireUser(): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/dashboard');
  if (user.status !== 'ACTIVE') redirect('/suspended');
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== 'ADMIN') redirect('/dashboard?error=Admin%20access%20required');
  return user;
}

export async function requireEmployer() {
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({
    where: { userId: user.id },
    include: { company: true },
    orderBy: { createdAt: 'asc' },
  });
  if (!membership) redirect('/employer/onboarding');
  return { user, membership, company: membership.company };
}

export function hashToken(token: string): string {
  return sha256(token);
}

export function newToken(): string {
  return randomBytes(32).toString('base64url');
}

// Simple in-memory login throttle (per process). Good enough for a single-node
// deployment; documented in SECURITY notes for multi-node setups.
const attempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginThrottle(key: string): { ok: boolean; retryInMinutes: number } {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return { ok: true, retryInMinutes: 0 };
  }
  entry.count += 1;
  if (entry.count > 8) {
    return { ok: false, retryInMinutes: Math.ceil((entry.resetAt - now) / 60000) };
  }
  return { ok: true, retryInMinutes: 0 };
}

export function clearLoginThrottle(key: string): void {
  attempts.delete(key);
}

export function ownerEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}
