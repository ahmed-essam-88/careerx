import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { formatDate, formatMoney } from '@/lib/utils';
import { PrintTrigger } from '@/components/PrintTrigger';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Invoice' };

export default async function InvoicePage({ params }: { params: Promise<{ orderId: string }> }) {
  const lang = await getLang();
  const { orderId } = await params;
  const user = await requireUser();
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) notFound();
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-2xl">
      <PrintTrigger auto={false} />
      <div className="cv-print rounded-xl border border-slate-200 bg-white p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-lg font-bold tracking-wide text-slate-900">{settings['site.name']}</p>
            <p className="text-xs text-slate-500">{settings['site.supportEmail']}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-900">{t(lang, "Invoice", "الفاتورة")}</p>
            <p className="font-mono text-xs text-slate-600">{order.invoiceNo}</p>
            <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{t(lang, "Billed to", "الفاتورة على")}</p>
            <p className="mt-1 font-medium text-slate-900">{user.name}</p>
            <p className="text-slate-600">{user.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{t(lang, "Status", "الحالة")}</p>
            <p className="mt-1 font-medium text-slate-900">{order.status}</p>
            {order.verifiedAt ? <p className="text-xs text-slate-500">{t(lang, 'Verified', 'متأكد')} {formatDate(order.verifiedAt)}</p> : null}
          </div>
        </div>
        <table className="mt-6 w-full text-sm">
          <thead><tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500"><th className="py-2">{t(lang, "Description", "الوصف")}</th><th className="py-2 text-right">{t(lang, "Amount", "المبلغ")}</th></tr></thead>
          <tbody>
            <tr className="border-b border-slate-100"><td className="py-3">{order.planCode} · {t(lang, '1 month', 'شهر واحد')}</td><td className="py-3 text-right">{formatMoney(order.amountCents, order.currency)}</td></tr>
          </tbody>
        </table>
        <div className="mt-4 flex justify-end">
          <p className="text-base font-semibold text-slate-900">{t(lang, 'Total', 'الإجمالي')} {formatMoney(order.amountCents, order.currency)}</p>
        </div>
        <p className="mt-8 text-xs text-slate-500">
          Paid by {order.method === 'MANUAL_TRANSFER' ? 'bank transfer' : order.method.toLowerCase()}{order.reference ? ` · reference ${order.reference}` : ''}. Revenue is recorded against the platform owner&apos;s configured account.
        </p>
      </div>
    </div>
  );
}
