'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { audit } from '@/lib/audit';
import { notify } from '@/lib/notify';
import { setSetting } from '@/lib/settings';

export async function setUserRoleAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = String(formData.get('userId') ?? '');
  const role = String(formData.get('role') ?? 'USER');
  if (!['USER', 'PREMIUM', 'ADMIN'].includes(role)) redirect('/admin/users?error=Unknown%20role');
  if (userId === admin.id) redirect('/admin/users?error=You%20cannot%20change%20your%20own%20role');
  await prisma.user.update({ where: { id: userId }, data: { role } });
  await audit({ actorId: admin.id, action: 'admin.user_role', entity: 'User', entityId: userId, meta: { role } });
  redirect('/admin/users?message=Role%20updated');
}

export async function setUserStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = String(formData.get('userId') ?? '');
  const status = String(formData.get('status') ?? 'ACTIVE');
  if (userId === admin.id) redirect('/admin/users?error=You%20cannot%20suspend%20yourself');
  await prisma.user.update({ where: { id: userId }, data: { status } });
  if (status === 'SUSPENDED') await prisma.session.deleteMany({ where: { userId } });
  await audit({ actorId: admin.id, action: 'admin.user_status', entity: 'User', entityId: userId, meta: { status } });
  redirect('/admin/users?message=Status%20updated');
}

export async function setCompanyVerificationAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const companyId = String(formData.get('companyId') ?? '');
  const status = String(formData.get('status') ?? 'VERIFIED');
  if (!['VERIFIED', 'REJECTED', 'PENDING'].includes(status)) redirect('/admin/companies?error=Unknown%20status');
  const company = await prisma.company.update({
    where: { id: companyId },
    data: { verificationStatus: status, verifiedAt: status === 'VERIFIED' ? new Date() : null },
    include: { members: true },
  });
  for (const member of company.members) {
    await notify({
      userId: member.userId,
      type: 'COMPANY',
      title: `Company ${status.toLowerCase()}: ${company.name}`,
      body: status === 'VERIFIED' ? 'Your company is verified. You can publish jobs without the unverified limit.' : status === 'REJECTED' ? 'Verification was rejected. Update the company profile and ask for a review.' : 'Verification is pending review.',
      href: '/employer/company',
      email: true,
    });
  }
  await audit({ actorId: admin.id, action: 'admin.company_verification', entity: 'Company', entityId: companyId, meta: { status } });
  redirect('/admin/companies?message=Company%20updated');
}

export async function moderateJobAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const jobId = String(formData.get('jobId') ?? '');
  const status = String(formData.get('status') ?? 'CLOSED');
  await prisma.job.update({ where: { id: jobId }, data: { status } });
  await audit({ actorId: admin.id, action: 'admin.job_moderation', entity: 'Job', entityId: jobId, meta: { status } });
  redirect('/admin/jobs?message=Job%20updated');
}

export async function verifyPaymentAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const orderId = String(formData.get('orderId') ?? '');
  const decision = String(formData.get('decision') ?? 'PAID');
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) redirect('/admin/payments?error=Order%20not%20found');

  if (decision === 'PAID') {
    const periodEnd = new Date(Date.now() + 30 * 24 * 3600 * 1000);
    await prisma.$transaction([
      prisma.order.update({ where: { id: order.id }, data: { status: 'PAID', verifiedById: admin.id, verifiedAt: new Date() } }),
      prisma.payment.updateMany({ where: { orderId: order.id }, data: { status: 'CONFIRMED' } }),
      ...(order.userId
        ? [
            prisma.subscription.upsert({
              where: { userId: order.userId },
              update: { planCode: order.planCode, status: 'ACTIVE', currentPeriodEnd: periodEnd, source: 'MANUAL', orderId: order.id },
              create: { userId: order.userId, planCode: order.planCode, status: 'ACTIVE', currentPeriodEnd: periodEnd, source: 'MANUAL', orderId: order.id },
            }),
            prisma.user.update({ where: { id: order.userId }, data: { role: order.planCode === 'PREMIUM' ? 'PREMIUM' : 'USER' } }),
          ]
        : []),
    ]);
    if (order.userId) {
      await notify({ userId: order.userId, type: 'PAYMENT', title: `Payment verified: ${order.invoiceNo}`, body: `Your ${order.planCode} plan is active until ${periodEnd.toDateString()}.`, href: `/dashboard/billing/invoices/${order.id}`, email: true });
    }
    await audit({ actorId: admin.id, action: 'admin.payment_verify', entity: 'Order', entityId: order.id });
    redirect('/admin/payments?message=Payment%20verified');
  }

  if (decision === 'REFUNDED') {
    await prisma.$transaction([
      prisma.order.update({ where: { id: order.id }, data: { status: 'REFUNDED', refundedAt: new Date() } }),
      prisma.payment.updateMany({ where: { orderId: order.id }, data: { status: 'REFUNDED' } }),
      ...(order.userId
        ? [
            prisma.subscription.updateMany({ where: { userId: order.userId }, data: { planCode: 'FREE', status: 'ACTIVE', currentPeriodEnd: null } }),
            prisma.user.update({ where: { id: order.userId }, data: { role: 'USER' } }),
          ]
        : []),
    ]);
    if (order.userId) {
      await notify({ userId: order.userId, type: 'PAYMENT', title: `Payment refunded: ${order.invoiceNo}`, body: 'The plan has been returned to the free tier.', href: '/dashboard/billing', email: true });
    }
    await audit({ actorId: admin.id, action: 'admin.payment_refund', entity: 'Order', entityId: order.id });
    redirect('/admin/payments?message=Payment%20refunded');
  }

  await prisma.order.update({ where: { id: order.id }, data: { status: 'FAILED' } });
  await audit({ actorId: admin.id, action: 'admin.payment_reject', entity: 'Order', entityId: order.id });
  redirect('/admin/payments?message=Order%20marked%20failed');
}

export async function resolveReportAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? 'RESOLVED');
  const resolution = String(formData.get('resolution') ?? '').slice(0, 500);
  await prisma.report.update({ where: { id }, data: { status, resolution: resolution || null, resolvedAt: new Date() } });
  await audit({ actorId: admin.id, action: 'admin.report', entity: 'Report', entityId: id, meta: { status } });
  redirect('/admin/reports?message=Report%20updated');
}

export async function saveSettingsAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const keys = [
    'site.name', 'site.tagline', 'site.supportEmail', 'payments.enabled', 'payments.currency',
    'payments.bankName', 'payments.accountName', 'payments.accountNumber', 'payments.iban',
    'payments.instructions', 'payments.revenueAccount', 'jobs.autoPublish',
  ];
  for (const key of keys) {
    if (formData.has(key)) await setSetting(key, String(formData.get(key) ?? '').slice(0, 2000));
  }
  await audit({ actorId: admin.id, action: 'admin.settings', entity: 'Setting' });
  redirect('/admin/settings?message=Settings%20saved');
}
