import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { formatMoney, STATUS_LABELS } from '@/lib/utils';
import { submitPaymentReferenceAction } from '@/app/actions/billing';
import { Alert, Badge, Card, Field } from '@/components/ui';

export const metadata = { title: 'Checkout' };

export default async function CheckoutPage({ params, searchParams }: { params: Promise<{ orderId: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const { orderId } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) notFound();
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/dashboard/billing" className="btn-ghost btn-sm">← Billing</Link>
      {query.message ? <Alert tone="success">{query.message}</Alert> : null}
      {query.error ? <Alert tone="error">{query.error}</Alert> : null}

      <Card className="card-pad">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Bank transfer</h1>
            <p className="mt-1 text-sm text-slate-600">Invoice {order.invoiceNo}</p>
          </div>
          <Badge tone={order.status === 'PAID' ? 'mint' : order.status === 'AWAITING_VERIFICATION' ? 'amber' : 'slate'}>{STATUS_LABELS[order.status] ?? order.status}</Badge>
        </div>

        <dl className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-slate-500">Plan</dt><dd className="font-medium text-slate-900">{order.planCode}</dd></div>
          <div><dt className="text-xs text-slate-500">Amount</dt><dd className="font-medium text-slate-900">{formatMoney(order.amountCents, order.currency)}</dd></div>
          <div><dt className="text-xs text-slate-500">Bank</dt><dd>{settings['payments.bankName'] || 'Not configured'}</dd></div>
          <div><dt className="text-xs text-slate-500">Account name</dt><dd>{settings['payments.accountName'] || 'Not configured'}</dd></div>
          <div><dt className="text-xs text-slate-500">Account number</dt><dd>{settings['payments.accountNumber'] || '—'}</dd></div>
          <div><dt className="text-xs text-slate-500">IBAN</dt><dd>{settings['payments.iban'] || '—'}</dd></div>
        </dl>

        <p className="mt-3 text-sm text-slate-600">{settings['payments.instructions']}</p>

        {order.status === 'AWAITING_VERIFICATION' ? (
          <div className="mt-3"><Alert tone="info" title="Reference received">An administrator will confirm the transfer. Your plan activates as soon as it is verified.</Alert></div>
        ) : order.status === 'PAID' ? (
          <div className="mt-3"><Alert tone="success" title="Payment verified">Your plan is active.</Alert></div>
        ) : (
          <form action={submitPaymentReferenceAction} className="mt-4 space-y-3">
            <input type="hidden" name="orderId" value={order.id} />
            <Field label="Transfer reference" htmlFor="reference" hint="The reference or transaction number from your bank receipt.">
              <input id="reference" name="reference" className="input" required placeholder="e.g. TRX-88421903" />
            </Field>
            <Field label="Note (optional)" htmlFor="note">
              <input id="note" name="note" className="input" placeholder="Anything the administrator should know" />
            </Field>
            <button className="btn-primary w-full">I have transferred the amount</button>
          </form>
        )}

        <p className="mt-4 text-xs text-slate-500">
          CAREERX never asks for card numbers, CVV codes or online banking passwords. Only transfer to the account shown above, and only after the
          administrator has published it.
        </p>
      </Card>
    </div>
  );
}
