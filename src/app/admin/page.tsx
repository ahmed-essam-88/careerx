import Link from 'next/link';
import { Users, Building2, Briefcase, Wallet, FileWarning, Sparkles } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getAiStatus } from '@/lib/ai';
import { formatDate, formatMoney, timeAgo , statusLabel} from '@/lib/utils';
import { Badge, Card, SectionTitle, StatCard } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Admin overview' };
export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
  const lang = await getLang();
  const [users, companies, jobs, applications, orders, reports, aiRuns, recent, aiStatus] = await Promise.all([
    prisma.user.count(),
    prisma.company.count(),
    prisma.job.count(),
    prisma.application.count(),
    prisma.order.findMany({ where: { status: 'PAID' }, select: { amountCents: true, currency: true } }),
    prisma.report.count({ where: { status: 'OPEN' } }),
    prisma.aiRun.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8, include: { actor: true } }),
    getAiStatus(),
  ]);

  const revenue = orders.reduce((sum, o) => sum + o.amountCents, 0);
  const currency = orders[0]?.currency ?? 'EGP';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Admin overview", "نظرة عامة للإدارة")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Platform health, revenue and moderation at a glance.", "صحة المنصة والإيراد والمراجعة في نظرة واحدة.")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t(lang, "Users", "المستخدمين")} value={users} icon={<Users size={18} />} />
        <StatCard label={t(lang, "Companies", "الشركات")} value={companies} icon={<Building2 size={18} />} tone="violet" />
        <StatCard label={t(lang, "Jobs", "الوظائف")} value={jobs} hint={`${applications} applications`} icon={<Briefcase size={18} />} tone="mint" />
        <StatCard label={t(lang, "Verified revenue", "الإيراد المؤكد")} value={formatMoney(revenue, currency)} hint={`${orders.length} paid orders`} icon={<Wallet size={18} />} tone="amber" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="card-pad">
          <SectionTitle title={t(lang, "Moderation", "المراجعة")} />
          <Link href="/admin/reports" className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300">
            <span className="inline-flex items-center gap-2"><FileWarning size={15} /> {t(lang, "Open reports", "افتح البلاغات")}</span><Badge tone={reports ? 'amber' : 'mint'}>{reports}</Badge>
          </Link>
          <Link href="/admin/payments" className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300">
            <span className="inline-flex items-center gap-2"><Wallet size={15} /> {t(lang, "Payments to verify", "مدفوعات للتأكيد")}</span>
            <Badge tone="amber">{await prisma.order.count({ where: { status: 'AWAITING_VERIFICATION' } })}</Badge>
          </Link>
          <Link href="/admin/companies" className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300">
            <span className="inline-flex items-center gap-2"><Building2 size={15} /> {t(lang, "Companies pending", "شركات بانتظار المراجعة")}</span>
            <Badge tone="amber">{await prisma.company.count({ where: { verificationStatus: 'PENDING' } })}</Badge>
          </Link>
        </Card>

        <Card className="card-pad">
          <SectionTitle title={t(lang, "Model provider", "مزوّد الموديل")} subtitle={aiStatus.provider} />
          <p className={`rounded-lg px-3 py-2 text-xs ${aiStatus.available ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>
            {aiStatus.available ? `Connected · ${aiStatus.model}` : 'No model reachable'}
          </p>
          <p className="mt-2 text-xs text-slate-500">{aiStatus.message}</p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><Sparkles size={13} /> {aiRuns} {t(lang, "assistant runs recorded", "محاولة مساعد مسجلة")}</p>
        </Card>

        <Card className="card-pad">
          <SectionTitle title={t(lang, "Recent admin activity", "آخر نشاط الإدارة")} action={<Link href="/admin/audit" className="text-sm text-brand-700 hover:underline">{t(lang, "Log", "السجل")}</Link>} />
          <ul className="space-y-2 text-sm">
            {recent.map((entry) => (
              <li key={entry.id}>
                <p className="text-slate-800">{entry.action}</p>
                <p className="text-xs text-slate-500">{entry.actor?.name ?? 'System'} · {timeAgo(entry.createdAt, lang)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Latest orders", "آخر الطلبات")} action={<Link href="/admin/payments" className="text-sm text-brand-700 hover:underline">{t(lang, "All payments", "كل المدفوعات")}</Link>} />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>{t(lang, "Invoice", "الفاتورة")}</th><th>{t(lang, "User", "المستخدم")}</th><th>{t(lang, "Plan", "الخطة")}</th><th>{t(lang, "Amount", "المبلغ")}</th><th>{t(lang, "Status", "الحالة")}</th><th>{t(lang, "Date", "التاريخ")}</th></tr></thead>
            <tbody>
              {(await prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 6, include: { user: true } })).map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-xs">{o.invoiceNo}</td>
                  <td>{o.user?.email ?? '—'}</td>
                  <td>{o.planCode}</td>
                  <td>{formatMoney(o.amountCents, o.currency)}</td>
                  <td>{statusLabel(o.status, lang)}</td>
                  <td className="text-slate-500">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
