import { prisma } from '@/lib/db';
import { verifyPaymentAction } from '@/app/actions/admin';
import { formatDateTime, formatMoney, STATUS_LABELS } from '@/lib/utils';
import { Alert, Badge, Card, SectionTitle, StatCard } from '@/components/ui';

export const metadata = { title: 'Payments' };

export default async function AdminPaymentsPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const params = await searchParams;
  const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' }, include: { user: true, payments: true }, take: 100 });
  const paid = orders.filter((o) => o.status === 'PAID');
  const refunded = orders.filter((o) => o.status === 'REFUNDED');
  const pending = orders.filter((o) => o.status === 'AWAITING_VERIFICATION');
  const currency = orders[0]?.currency ?? 'EGP';
  const revenue = paid.reduce((s, o) => s + o.amountCents, 0) - refunded.reduce((s, o) => s + o.amountCents, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Payments</h1>
        <p className="mt-1 text-sm text-slate-600">Verify manual transfers and record refunds. All revenue belongs to the configured owner account.</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Net revenue" value={formatMoney(revenue, currency)} hint="Paid minus refunds" />
        <StatCard label="Paid orders" value={paid.length} tone="mint" />
        <StatCard label="Awaiting verification" value={pending.length} tone="amber" />
        <StatCard label="Refunded" value={refunded.length} tone="violet" />
      </div>

      <Card className="card-pad">
        <SectionTitle title="Orders" subtitle="Verify only after the transfer appears in the owner's account" />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Invoice</th><th>User</th><th>Plan</th><th>Amount</th><th>Reference</th><th>Status</th><th>Created</th><th>Decision</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-xs">{o.invoiceNo}</td>
                  <td className="text-xs">{o.user?.email ?? '—'}</td>
                  <td>{o.planCode}</td>
                  <td>{formatMoney(o.amountCents, o.currency)}</td>
                  <td className="font-mono text-xs">{o.reference ?? '—'}</td>
                  <td><Badge tone={o.status === 'PAID' ? 'mint' : o.status === 'AWAITING_VERIFICATION' ? 'amber' : o.status === 'REFUNDED' ? 'violet' : 'slate'}>{STATUS_LABELS[o.status] ?? o.status}</Badge></td>
                  <td className="text-slate-500">{formatDateTime(o.createdAt)}</td>
                  <td>
                    {['PAID', 'REFUNDED', 'FAILED'].includes(o.status) ? <span className="text-xs text-slate-400">—</span> : (
                      <div className="flex gap-1">
                        <form action={verifyPaymentAction}><input type="hidden" name="orderId" value={o.id} /><input type="hidden" name="decision" value="PAID" /><button className="btn-ghost btn-sm text-emerald-700">Verify</button></form>
                        <form action={verifyPaymentAction}><input type="hidden" name="orderId" value={o.id} /><input type="hidden" name="decision" value="FAILED" /><button className="btn-ghost btn-sm text-rose-600">Reject</button></form>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
