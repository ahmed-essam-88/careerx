import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDate, STATUS_LABELS } from '@/lib/utils';
import { Badge, Card, EmptyState } from '@/components/ui';

export const metadata = { title: 'Applicants' };

export default async function EmployerApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (!membership) redirect('/employer/onboarding');

  const applications = await prisma.application.findMany({
    where: { job: { companyId: membership.companyId }, ...(params.status ? { status: params.status } : {}) },
    include: { user: true, job: true, interviews: true },
    orderBy: { createdAt: 'desc' },
  });

  const stages = ['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Applicants</h1>
        <p className="mt-1 text-sm text-slate-600">{applications.length} application{applications.length === 1 ? '' : 's'}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/employer/applications" className={`btn-secondary btn-sm ${!params.status ? 'ring-1 ring-brand-400' : ''}`}>All</Link>
        {stages.map((s) => (
          <Link key={s} href={`/employer/applications?status=${s}`} className={`btn-secondary btn-sm ${params.status === s ? 'ring-1 ring-brand-400' : ''}`}>{STATUS_LABELS[s] ?? s}</Link>
        ))}
      </div>

      {applications.length === 0 ? (
        <EmptyState title="No applications in this view" body="Applications appear here as candidates apply to your published jobs." />
      ) : (
        <Card className="overflow-hidden">
          <div className="table-wrap border-0">
            <table className="table">
              <thead><tr><th>Candidate</th><th>Role</th><th>Stage</th><th>Applied</th><th></th></tr></thead>
              <tbody>
                {applications.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <p className="font-medium text-slate-900">{a.user.name}</p>
                      <p className="text-xs text-slate-500">{a.user.headline ?? a.user.email}</p>
                    </td>
                    <td className="text-slate-600">{a.job.title}</td>
                    <td><Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' || a.status === 'WITHDRAWN' ? 'rose' : 'brand'}>{STATUS_LABELS[a.status] ?? a.status}</Badge></td>
                    <td className="text-slate-500">{formatDate(a.createdAt)}</td>
                    <td className="text-right"><Link href={`/employer/applications/${a.id}`} className="btn-secondary btn-sm">Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
