import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Briefcase, Users, CalendarClock, Eye } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { timeAgo, STATUS_LABELS } from '@/lib/utils';
import { Alert, Badge, Card, EmptyState, SectionTitle, StatCard } from '@/components/ui';

export const metadata = { title: 'Employer overview' };

export default async function EmployerHome({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id }, include: { company: true } });
  if (!membership) redirect('/employer/onboarding');
  const companyId = membership.companyId;

  const [jobs, applications, interviews] = await Promise.all([
    prisma.job.findMany({ where: { companyId }, include: { _count: { select: { applications: true } } }, orderBy: { createdAt: 'desc' } }),
    prisma.application.findMany({ where: { job: { companyId } }, include: { user: true, job: true }, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.interview.findMany({ where: { application: { job: { companyId } }, scheduledAt: { gte: new Date() } }, include: { application: { include: { user: true, job: true } } }, orderBy: { scheduledAt: 'asc' }, take: 4 }),
  ]);

  const published = jobs.filter((j) => j.status === 'PUBLISHED');
  const totalApplicants = jobs.reduce((sum, j) => sum + j._count.applications, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{membership.company.name}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {membership.role.toLowerCase()} · {membership.company.verificationStatus === 'VERIFIED' ? 'verified company' : `verification ${membership.company.verificationStatus.toLowerCase()}`}
          </p>
        </div>
        <Link href="/employer/jobs/new" className="btn-primary">Post a job</Link>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      {membership.company.verificationStatus !== 'VERIFIED' ? (
        <Alert tone="warn" title="Verification pending">
          An administrator is reviewing this company. Until it is verified you can publish one job. Add a website and a full description to speed up review.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Published jobs" value={published.length} hint={`${jobs.length} total`} icon={<Briefcase size={18} />} />
        <StatCard label="Applicants" value={totalApplicants} hint="Across all roles" icon={<Users size={18} />} tone="violet" />
        <StatCard label="Interviews ahead" value={interviews.length} hint={interviews[0] ? timeAgo(interviews[0].scheduledAt) : 'None scheduled'} icon={<CalendarClock size={18} />} tone="amber" />
        <StatCard label="Job views" value={jobs.reduce((s, j) => s + j.views, 0)} hint="All time" icon={<Eye size={18} />} tone="mint" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="card-pad">
          <SectionTitle title="Latest applicants" action={<Link href="/employer/applications" className="text-sm text-brand-700 hover:underline">All</Link>} />
          {applications.length === 0 ? <EmptyState title="No applicants yet" body="Publish a job and applications will appear here." /> : (
            <div className="space-y-2">
              {applications.map((a) => (
                <Link key={a.id} href={`/employer/applications/${a.id}`} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 hover:border-brand-300">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{a.user.name}</p>
                    <p className="text-xs text-slate-500">{a.job.title} · {timeAgo(a.createdAt)}</p>
                  </div>
                  <Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' ? 'rose' : 'brand'}>{STATUS_LABELS[a.status] ?? a.status}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="card-pad">
          <SectionTitle title="Upcoming interviews" />
          {interviews.length === 0 ? <p className="text-sm text-slate-500">No interviews scheduled.</p> : (
            <div className="space-y-2">
              {interviews.map((i) => (
                <div key={i.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <p className="font-medium text-slate-800">{i.application.user.name} · {i.application.job.title}</p>
                  <p className="text-xs text-slate-500">{i.scheduledAt.toLocaleString()} · {i.mode.toLowerCase()}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="card-pad">
        <SectionTitle title="Your jobs" action={<Link href="/employer/jobs" className="text-sm text-brand-700 hover:underline">Manage</Link>} />
        {jobs.length === 0 ? <p className="text-sm text-slate-500">No jobs yet.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Role</th><th>Status</th><th>Applicants</th><th>Views</th></tr></thead>
              <tbody>
                {jobs.slice(0, 6).map((j) => (
                  <tr key={j.id}>
                    <td className="font-medium text-slate-900"><Link href={`/employer/jobs/${j.id}`} className="hover:underline">{j.title}</Link></td>
                    <td><Badge tone={j.status === 'PUBLISHED' ? 'mint' : j.status === 'CLOSED' ? 'rose' : 'slate'}>{STATUS_LABELS[j.status] ?? j.status}</Badge></td>
                    <td>{j._count.applications}</td>
                    <td>{j.views}</td>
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
