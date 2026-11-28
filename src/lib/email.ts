import 'server-only';
import { prisma } from './db';

export function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

type MailInput = { to: string; subject: string; text: string };

/**
 * Sends mail only when a free SMTP account is configured (e.g. a Gmail app
 * password). Without SMTP every message is written to the EmailLog table so the
 * admin can read it in the admin dashboard - nothing is silently dropped.
 */
export async function sendEmail({ to, subject, text }: MailInput): Promise<{ sent: boolean; error?: string }> {
  if (!smtpConfigured()) {
    await prisma.emailLog.create({ data: { to, subject, body: text, status: 'LOGGED' } });
    return { sent: false, error: 'SMTP not configured - message logged in admin > email log' };
  }
  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT ?? 587) === 465,
      auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS! },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM ?? 'CAREERX <no-reply@careerx.local>',
      to,
      subject,
      text,
    });
    await prisma.emailLog.create({ data: { to, subject, body: text, status: 'SENT' } });
    return { sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown SMTP error';
    await prisma.emailLog.create({ data: { to, subject, body: text, status: 'FAILED', error: message } });
    return { sent: false, error: message };
  }
}
