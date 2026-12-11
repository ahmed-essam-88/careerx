import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { formatMoney, STATUS_LABELS , statusLabel} from '@/lib/utils';
import { submitPaymentReferenceAction } from '@/app/actions/billing';
import { Alert, Badge, Card, Field } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Checkout' };

export default async function CheckoutPage({ params, searchParams }: { params: Promise<{ orderId: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const { orderId } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) notFound();
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/dashboard/billing" className="btn-ghost btn-sm">{t(lang, "← Billing", "← الفوترة")}</Link>
      {query.message ? <Alert tone="success">{query.message}</Alert> : null}
      {query.error ? <Alert tone="error">{query.error}</Alert> : null}

      <Card className="card-pad">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">{t(lang, "Bank transfer", "تحويل بنكي")}</h1>
            <p className="mt-1 text-sm text-slate-600">{t(lang, 'Invoice', 'الفاتورة')} {order.invoiceNo}</p>
          </div>
          <Badge tone={order.status === 'PAID' ? 'mint' : order.status === 'AWAITING_VERIFICATION' ? 'amber' : 'slate'}>{statusLabel(order.status, lang)}</Badge>
        </div>

        <dl className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-slate-500">{t(lang, "Plan", "الخطة")}</dt><dd className="font-medium text-slate-900">{order.planCode}</dd></div>
          <div><dt className="text-xs text-slate-500">{t(lang, "Amount", "المبلغ")}</dt><dd className="font-medium text-slate-900">{formatMoney(order.amountCents, order.currency)}</dd></div>
          <div><dt className="text-xs text-slate-500">{t(lang, "Bank", "البنك")}</dt><dd>{settings['payments.bankName'] || t(lang, 'Not configured', 'مش مضبوط')}</dd></div>
          <div><dt className="text-xs text-slate-500">{t(lang, "Account name", "اسم الحساب")}</dt><dd>{settings['payments.accountName'] || t(lang, 'Not configured', 'مش مضبوط')}</dd></div>
          <div><dt className="text-xs text-slate-500">{t(lang, "Account number", "رقم الحساب")}</dt><dd>{settings['payments.accountNumber'] || '—'}</dd></div>
          <div><dt className="text-xs text-slate-500">{t(lang, "IBAN", "IBAN")}</dt><dd>{settings['payments.iban'] || '—'}</dd></div>
        </dl>

        <p className="mt-3 text-sm text-slate-600">{settings['payments.instructions']}</p>

        {order.status === 'AWAITING_VERIFICATION' ? (
          <div className="mt-3"><Alert tone="info" title={t(lang, "Reference received", "تم استلام المرجع")}>{t(lang, "An administrator will confirm the transfer. Your plan activates as soon as it is verified.", "الإدارة هتأكد التحويل، والخطة بتتفعّل أول ما يتم التأكيد.")}</Alert></div>
        ) : order.status === 'PAID' ? (
          <div className="mt-3"><Alert tone="success" title={t(lang, "Payment verified", "الدفع متأكد")}>{t(lang, "Your plan is active.", "خطتك مفعّلة.")}</Alert></div>
        ) : (
          <form action={submitPaymentReferenceAction} className="mt-4 space-y-3">
            <input type="hidden" name="orderId" value={order.id} />
            <Field label={t(lang, "Transfer reference", "مرجع التحويل")} htmlFor="reference" hint={t(lang, "The reference or transaction number from your bank receipt.", "رقم المرجع أو العملية اللي في إيصال البنك.")}>
              <input id="reference" name="reference" className="input" required placeholder={t(lang, "e.g. TRX-88421903", "مثال: TRX-88421903")} />
            </Field>
            <Field label={t(lang, "Note (optional)", "ملاحظة (اختياري)")} htmlFor="note">
              <input id="note" name="note" className="input" placeholder={t(lang, "Anything the administrator should know", "أي حاجة تحب الإدارة تعرفها")} />
            </Field>
            <button className="btn-primary w-full">{t(lang, "I have transferred the amount", "حوّلت المبلغ")}</button>
          </form>
        )}

        <p className="mt-4 text-xs text-slate-500">
          {t(lang, "CAREERX never asks for card numbers, CVV codes or online banking passwords. Only transfer to the account shown above, and only after the administrator has published it.", "CAREERX عمره ما بيطلب أرقام كروت أو CVV أو كلمات سر الخدمات البنكية. حوّل على الحساب اللي فوق بس، وبعد ما الإدارة تنشره.")}
        </p>
      </Card>
    </div>
  );
}
