import Link from 'next/link';
import { Check, Receipt, Wallet } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getAccount } from '@/lib/account';
import { getSettings } from '@/lib/settings';
import { formatDate, formatMoney, STATUS_LABELS , statusLabel} from '@/lib/utils';
import { createOrderAction } from '@/app/actions/billing';
import { Alert, Badge, Card, SectionTitle } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Plan & billing' };

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const account = await getAccount(user);
  const [orders, settings] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } }),
    getSettings(),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Plan & billing", "الخطة والفوترة")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "No card is ever stored. Payments go directly to the platform owner&apos;s account.", "مفيش بيانات كارت بتتخزن. المدفوعات بتروح على حساب مالك المنصة مباشرة.")}</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="card-pad">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t(lang, "Current plan", "الخطة الحالية")}</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">{account.plan.name}</p>
          <p className="mt-1 text-xs text-slate-500">{account.plan.priceCents === 0 ? t(lang, 'Free', 'مجاني') : `${formatMoney(account.plan.priceCents, account.plan.currency)} ${t(lang, '/ month', '/ شهر')}`}</p>
        </Card>
        <Card className="card-pad">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t(lang, "Assistant runs this month", "محاولات المساعد هذا الشهر")}</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">{account.aiUsed} / {account.plan.aiRunsPerMonth}</p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full bg-brand-500" style={{ width: `${Math.min(100, (account.aiUsed / account.plan.aiRunsPerMonth) * 100)}%` }} />
          </div>
        </Card>
        <Card className="card-pad">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t(lang, "Saved CVs", "السير المحفوظة")}</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">{account.cvCount} / {account.plan.cvLimit}</p>
          <p className="mt-1 text-xs text-slate-500">{t(lang, "Delete an old CV to free a slot.", "احذف سيرة قديمة عشان تفضي مكان.")}</p>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {account.plans.map((plan) => (
          <Card key={plan.code} className={`card-pad ${plan.code === account.planCode ? 'ring-2 ring-brand-500' : ''}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
              {plan.code === account.planCode ? <Badge tone="mint">{t(lang, "Current", "الحالي")}</Badge> : null}
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{plan.priceCents === 0 ? t(lang, 'Free', 'مجاني') : formatMoney(plan.priceCents, plan.currency)}</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              {plan.features.map((f) => <li key={f} className="flex gap-2"><Check size={14} className="mt-0.5 text-mint-600" /> {f}</li>)}
            </ul>
            {plan.code !== account.planCode && plan.priceCents > 0 ? (
              <form action={createOrderAction} className="mt-4">
                <input type="hidden" name="planCode" value={plan.code} />
                <button className="btn-primary w-full"><Wallet size={15} /> {t(lang, 'Choose', 'اختار')} {plan.name}</button>
              </form>
            ) : null}
            {plan.code !== account.planCode && plan.priceCents === 0 ? (
              <p className="mt-4 text-xs text-slate-500">{t(lang, "The free plan applies automatically when a paid plan expires.", "الخطة المجانية بترجع تلقائي لما الخطة المدفوعة تخلص.")}</p>
            ) : null}
          </Card>
        ))}
      </div>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Payment details", "بيانات الدفع")} subtitle={t(lang, "Configured by the platform owner", "مضبوط من مالك المنصة")} />
        {settings['payments.bankName'] || settings['payments.accountNumber'] || settings['payments.iban'] ? (
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div><dt className="text-xs text-slate-500">{t(lang, "Bank", "البنك")}</dt><dd className="text-slate-800">{settings['payments.bankName'] || '—'}</dd></div>
            <div><dt className="text-xs text-slate-500">{t(lang, "Account name", "اسم الحساب")}</dt><dd className="text-slate-800">{settings['payments.accountName'] || '—'}</dd></div>
            <div><dt className="text-xs text-slate-500">{t(lang, "Account number", "رقم الحساب")}</dt><dd className="text-slate-800">{settings['payments.accountNumber'] || '—'}</dd></div>
            <div><dt className="text-xs text-slate-500">{t(lang, "IBAN", "IBAN")}</dt><dd className="text-slate-800">{settings['payments.iban'] || '—'}</dd></div>
          </dl>
        ) : (
          <Alert tone="warn">{t(lang, 'The administrator has not published bank details yet. Contact', 'الإدارة لسه منزلتش بيانات البنك. كلّم')} {settings['site.supportEmail']} {t(lang, 'to pay.', 'عشان تدفع.')}</Alert>
        )}
        <p className="mt-3 text-xs text-slate-500">{settings['payments.instructions']}</p>
      </Card>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Orders and invoices", "الطلبات والفواتير")} subtitle={t(lang, "Manual transfers are verified by an administrator", "التحويلات اليدوية بتتأكد من الإدارة")} />
        {orders.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No orders yet.", "مفيش طلبات شراء لسه.")}</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t(lang, "Invoice", "الفاتورة")}</th><th>{t(lang, "Plan", "الخطة")}</th><th>{t(lang, "Amount", "المبلغ")}</th><th>{t(lang, "Status", "الحالة")}</th><th>{t(lang, "Date", "التاريخ")}</th><th></th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="font-mono text-xs">{o.invoiceNo}</td>
                    <td>{o.planCode}</td>
                    <td>{formatMoney(o.amountCents, o.currency)}</td>
                    <td><Badge tone={o.status === 'PAID' ? 'mint' : o.status === 'AWAITING_VERIFICATION' ? 'amber' : o.status === 'REFUNDED' ? 'violet' : 'slate'}>{statusLabel(o.status, lang)}</Badge></td>
                    <td className="text-slate-500">{formatDate(o.createdAt)}</td>
                    <td className="text-right">
                      {o.status === 'PAID' ? <Link href={`/dashboard/billing/invoices/${o.id}`} className="btn-ghost btn-sm"><Receipt size={13} /> {t(lang, "Invoice", "الفاتورة")}</Link> : null}
                      {o.status === 'PENDING' ? <Link href={`/dashboard/billing/checkout/${o.id}`} className="btn-secondary btn-sm">{t(lang, "Continue", "كمّل")}</Link> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
