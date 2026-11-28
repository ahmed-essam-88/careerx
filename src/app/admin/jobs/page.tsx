import Link from 'next/link';
import { prisma } from '@/lib/db';
import { moderateJobAction } from '@/app/actions/admin';
import { formatDate, STATUS_LABELS } from '@/lib/utils';
import { Alert, Badge, Card } from '@/components/ui';

export const metadata = { title: 'Jobs moderation' };

export default async function AdminJobsPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const params = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: 'desc' }, include: { company: true, _count: { select: { applications: true } } }, take: 100 });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Jobs</h1>
        <p className="mt-1 text-sm text-slate-600">Moderate listings. Sample jobs come from the seed script.</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      <Card className="overflow-hidden">
        <div className="table-wrap border-0">
          <table className="table">
            <thead><tr><th>Role</th><th>Company</th><th>Status</th><th>Applicants</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td>
                    <Link href={`/dashboard/jobs/${j.id}`} className="font-medium text-slate-900 hover:underline">{j.title}</Link>
                    <p className="text-xs text-slate-500">{j.category} · {j.location}{j.remote ? ' · remote' : ''}</p>
                  </td>
                  <td className="text-slate-600">{j.company.name} {j.isSample ? <span className="badge-amber ml-1">sample</span> : null}</td>
                  <td><Badge tone={j.status === 'PUBLISHED' ? 'mint' : j.status === 'CLOSED' ? 'rose' : 'slate'}>{STATUS_LABELS[j.status] ?? j.status}</Badge></td>
                  <td>{j._count.applications}</td>
                  <td className="text-slate-500">{formatDate(j.createdAt)}</td>
                  <td>
                    <div className="flex gap-1">
                      {['PUBLISHED', 'CLOSED'].map((status) => (
                        <form key={status} action={moderateJobAction}>
                          <input type="hidden" name="jobId" value={j.id} />
                          <input type="hidden" name="status" value={status} />
                          <button className="btn-ghost btn-sm">{status === 'PUBLISHED' ? 'Publish' : 'Close'}</button>
                        </form>
                      ))}
                    </div>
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
