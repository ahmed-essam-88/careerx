'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getPlans } from '@/lib/account';
import { nextInvoiceNo } from '@/lib/payments';
import { notify } from '@/lib/notify';
import { audit } from '@/lib/audit';

export async function createOrderAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const planCode = String(formData.get('planCode') ?? '');
  const plans = await getPlans();
  const plan = plans.find((p) => p.code === planCode);
  if (!plan) redirect('/dashboard/billing?error=Unknown%20plan');
  if (plan.priceCents === 0) redirect('/dashboard/billing?error=The%20free%20plan%20needs%20no%20payment');

  const pending = await prisma.order.findFirst({ where: { userId: user.id, planCode, status: { in: ['PENDING', 'AWAITING_VERIFICATION'] } } });
  if (pending) redirect(`/dashboard/billing/checkout/${pending.id}`);

  const order = await prisma.order.create({
    data: {
      invoiceNo: await nextInvoiceNo(),
      userId: user.id,
      planCode,
      amountCents: plan.priceCents,
      currency: plan.currency,
      status: 'PENDING',
      method: 'MANUAL_TRANSFER',
    },
  });
  await audit({ actorId: user.id, action: 'order.create', entity: 'Order', entityId: order.id, meta: { planCode } });
  redirect(`/dashboard/billing/checkout/${order.id}`);
}

export async function submitPaymentReferenceAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const orderId = String(formData.get('orderId') ?? '');
  const reference = String(formData.get('reference') ?? '').trim().slice(0, 120);
  const note = String(formData.get('note') ?? '').trim().slice(0, 500);
  if (!reference) redirect(`/dashboard/billing/checkout/${orderId}?error=Enter%20the%20transfer%20reference`);

  const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) redirect('/dashboard/billing?error=Order%20not%20found');
  if (order.status === 'PAID') redirect(`/dashboard/billing/invoices/${order.id}`);

  await prisma.order.update({
    where: { id: order.id },
    data: { status: 'AWAITING_VERIFICATION', reference, payerNote: note || null },
  });
  await prisma.payment.create({ data: { orderId: order.id, provider: 'manual', providerRef: reference, amountCents: order.amountCents, status: 'AWAITING_VERIFICATION' } });

  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } });
  for (const admin of admins) {
    await notify({
      userId: admin.id,
      type: 'PAYMENT',
      title: `Payment to verify: ${order.invoiceNo}`,
      body: `${user.name} submitted reference ${reference}.`,
      href: '/admin/payments',
      email: true,
    });
  }
  await audit({ actorId: user.id, action: 'order.reference_submitted', entity: 'Order', entityId: order.id });
  redirect(`/dashboard/billing/checkout/${order.id}?message=Reference%20submitted.%20An%20administrator%20will%20verify%20it.`);
}
