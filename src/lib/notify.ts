import 'server-only';
import { prisma } from './db';
import { sendEmail, smtpConfigured } from './email';

export async function notify(params: {
  userId: string;
  type: string;
  title: string;
  body?: string;
  href?: string;
  email?: boolean;
}): Promise<void> {
  await prisma.notification.create({
    data: { userId: params.userId, type: params.type, title: params.title, body: params.body ?? null, href: params.href ?? null },
  });
  if (params.email && smtpConfigured()) {
    const user = await prisma.user.findUnique({ where: { id: params.userId }, select: { email: true } });
    if (user) {
      await sendEmail({ to: user.email, subject: params.title, text: params.body ?? params.title });
    }
  }
}
