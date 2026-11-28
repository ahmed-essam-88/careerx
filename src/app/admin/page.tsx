import Link from 'next/link';
import { Users, Building2, Briefcase, Wallet, FileWarning, Sparkles } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getAiStatus } from '@/lib/ai';
import { formatDate, formatMoney, timeAgo } from '@/lib/utils';
import { Badge, Card, SectionTitle, StatCard } from '@/components/ui';

export const metadata = { title: 'Admin overview' };
export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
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
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Admin overview</h1>
        <p className="mt-1 text-sm text-slate-600">Platform health, revenue and moderation at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Users" value={users} icon={<Users size={18} />} />
        <StatCard label="Companies" value={companies} icon={<Building2 size={18} />} tone="violet" />
        <StatCard label="Jobs" value={jobs} hint={`${applications} applications`} icon={<Briefcase size={18} />} tone="mint" />
        <StatCard label="Verified revenue" value={formatMoney(revenue, currency)} hint={`${orders.length} paid orders`} icon={<Wallet size={18} />} tone="amber" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="card-pad">
          <SectionTitle title="Moderation" />
          <Link href="/admin/reports" className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300">
            <span className="inline-flex items-center gap-2"><FileWarning size={15} /> Open reports</span><Badge tone={reports ? 'amber' : 'mint'}>{reports}</Badge>
          </Link>
          <Link href="/admin/payments" className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300">
            <span className="inline-flex items-center gap-2"><Wallet size={15} /> Payments to verify</span>
            <Badge tone="amber">{await prisma.order.count({ where: { status: 'AWAITING_VERIFICATION' } })}</Badge>
          </Link>
          <Link href="/admin/companies" className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300">
            <span className="inline-flex items-center gap-2"><Building2 size={15} /> Companies pending</span>
            <Badge tone="amber">{await prisma.company.count({ where: { verificationStatus: 'PENDING' } })}</Badge>
          </Link>
        </Card>

        <Card className="card-pad">
          <SectionTitle title="AI provider" subtitle={aiStatus.provider} />
          <p className={`rounded-lg px-3 py-2 text-xs ${aiStatus.available ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>
            {aiStatus.available ? `Connected · ${aiStatus.model}` : 'No model reachable'}
          </p>
          <p className="mt-2 text-xs text-slate-500">{aiStatus.message}</p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><Sparkles size={13} /> {aiRuns} AI runs recorded</p>
        </Card>

        <Card className="card-pad">
          <SectionTitle title="Recent admin activity" action={<Link href="/admin/audit" className="text-sm text-brand-700 hover:underline">Log</Link>} />
          <ul className="space-y-2 text-sm">
            {recent.map((entry) => (
              <li key={entry.id}>
                <p className="text-slate-800">{entry.action}</p>
                <p className="text-xs text-slate-500">{entry.actor?.name ?? 'System'} · {timeAgo(entry.createdAt)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="card-pad">
        <SectionTitle title="Latest orders" action={<Link href="/admin/payments" className="text-sm text-brand-700 hover:underline">All payments</Link>} />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Invoice</th><th>User</th><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {(await prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 6, include: { user: true } })).map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-xs">{o.invoiceNo}</td>
                  <td>{o.user?.email ?? '—'}</td>
                  <td>{o.planCode}</td>
                  <td>{formatMoney(o.amountCents, o.currency)}</td>
                  <td>{o.status}</td>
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
