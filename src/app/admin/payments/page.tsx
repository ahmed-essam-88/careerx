import { prisma } from '@/lib/db';
import { verifyPaymentAction } from '@/app/actions/admin';
import { formatDateTime, formatMoney, STATUS_LABELS , statusLabel} from '@/lib/utils';
import { Alert, Badge, Card, SectionTitle, StatCard } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Payments' };

export default async function AdminPaymentsPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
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
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Payments", "المدفوعات")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Verify manual transfers and record refunds. All revenue belongs to the configured owner account.", "أكد التحويلات اليدوية وسجّل المستردات. كل الإيراد بيروح لحساب المالك المضبوط.")}</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t(lang, "Net revenue", "صافي الإيراد")} value={formatMoney(revenue, currency)} hint={t(lang, "Paid minus refunds", "المدفوع ناقص المسترد")} />
        <StatCard label={t(lang, "Paid orders", "طلبات مدفوعة")} value={paid.length} tone="mint" />
        <StatCard label={t(lang, "Awaiting verification", "بانتظار التأكيد")} value={pending.length} tone="amber" />
        <StatCard label={t(lang, "Refunded", "مسترد")} value={refunded.length} tone="violet" />
      </div>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Orders", "طلبات الشراء")} subtitle={t(lang, "Verify only after the transfer appears in the owner's account", "أكد بعد ما التحويل يظهر في حساب المالك بس")} />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>{t(lang, "Invoice", "الفاتورة")}</th><th>{t(lang, "User", "المستخدم")}</th><th>{t(lang, "Plan", "الخطة")}</th><th>{t(lang, "Amount", "المبلغ")}</th><th>{t(lang, "Reference", "المرجع")}</th><th>{t(lang, "Status", "الحالة")}</th><th>{t(lang, "Created", "تاريخ الإنشاء")}</th><th>{t(lang, "Decision", "القرار")}</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-xs">{o.invoiceNo}</td>
                  <td className="text-xs">{o.user?.email ?? '—'}</td>
                  <td>{o.planCode}</td>
                  <td>{formatMoney(o.amountCents, o.currency)}</td>
                  <td className="font-mono text-xs">{o.reference ?? '—'}</td>
                  <td><Badge tone={o.status === 'PAID' ? 'mint' : o.status === 'AWAITING_VERIFICATION' ? 'amber' : o.status === 'REFUNDED' ? 'violet' : 'slate'}>{statusLabel(o.status, lang)}</Badge></td>
                  <td className="text-slate-500">{formatDateTime(o.createdAt)}</td>
                  <td>
                    {['PAID', 'REFUNDED', 'FAILED'].includes(o.status) ? <span className="text-xs text-slate-400">—</span> : (
                      <div className="flex gap-1">
                        <form action={verifyPaymentAction}><input type="hidden" name="orderId" value={o.id} /><input type="hidden" name="decision" value="PAID" /><button className="btn-ghost btn-sm text-emerald-700">{t(lang, "Verify", "تأكيد")}</button></form>
                        <form action={verifyPaymentAction}><input type="hidden" name="orderId" value={o.id} /><input type="hidden" name="decision" value="FAILED" /><button className="btn-ghost btn-sm text-rose-600">{t(lang, "Reject", "رفض")}</button></form>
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
