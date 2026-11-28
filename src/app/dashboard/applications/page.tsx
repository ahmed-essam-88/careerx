import Link from 'next/link';
import { ClipboardList } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDate, STATUS_LABELS } from '@/lib/utils';
import { Badge, Card, EmptyState } from '@/components/ui';

export const metadata = { title: 'Applications' };

export default async function ApplicationsPage() {
  const user = await requireUser();
  const applications = await prisma.application.findMany({
    where: { userId: user.id },
    include: { job: { include: { company: true } }, interviews: true },
    orderBy: { updatedAt: 'desc' },
  });

  const active = applications.filter((a) => !['WITHDRAWN', 'REJECTED', 'HIRED'].includes(a.status));
  const closed = applications.filter((a) => ['WITHDRAWN', 'REJECTED', 'HIRED'].includes(a.status));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Applications</h1>
        <p className="mt-1 text-sm text-slate-600">{active.length} active · {closed.length} closed</p>
      </div>
      {applications.length === 0 ? (
        <EmptyState title="No applications yet" body="Apply to a role and every stage will be tracked here." action={<Link href="/dashboard/jobs" className="btn-primary btn-sm">Browse jobs</Link>} />
      ) : (
        <Card className="overflow-hidden">
          <div className="table-wrap border-0">
            <table className="table">
              <thead><tr><th>Role</th><th>Company</th><th>Stage</th><th>Next step</th><th>Updated</th></tr></thead>
              <tbody>
                {applications.map((a) => {
                  const nextInterview = a.interviews.find((i) => i.status === 'SCHEDULED' && i.scheduledAt.getTime() > Date.now());
                  return (
                    <tr key={a.id}>
                      <td className="font-medium text-slate-900"><Link href={`/dashboard/applications/${a.id}`} className="hover:underline">{a.job.title}</Link></td>
                      <td className="text-slate-600">{a.job.company.name}</td>
                      <td><Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' || a.status === 'WITHDRAWN' ? 'rose' : 'brand'}>{STATUS_LABELS[a.status] ?? a.status}</Badge></td>
                      <td className="text-slate-600">{nextInterview ? `Interview ${formatDate(nextInterview.scheduledAt)}` : '—'}</td>
                      <td className="text-slate-500">{formatDate(a.updatedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {applications.length ? (
        <p className="flex items-center gap-2 text-xs text-slate-500"><ClipboardList size={13} /> Stage changes, interviews and messages are all recorded per application.</p>
      ) : null}
    </div>
  );
}
