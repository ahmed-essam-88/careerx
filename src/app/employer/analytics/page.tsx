import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { STATUS_LABELS } from '@/lib/utils';
import { StageChart, JobsPie } from '@/components/Charts';
import { Card, SectionTitle, StatCard } from '@/components/ui';

export const metadata = { title: 'Recruitment analytics' };

export default async function AnalyticsPage() {
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (!membership) redirect('/employer/onboarding');

  const jobs = await prisma.job.findMany({ where: { companyId: membership.companyId }, include: { _count: { select: { applications: true } } } });
  const applications = await prisma.application.findMany({ where: { job: { companyId: membership.companyId } }, select: { status: true, createdAt: true } });
  const interviews = await prisma.interview.count({ where: { application: { job: { companyId: membership.companyId } } } });

  const stageData = ['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'].map((stage) => ({
    stage: STATUS_LABELS[stage] ?? stage,
    count: applications.filter((a) => a.status === stage).length,
  }));
  const jobData = jobs.map((j) => ({ name: j.title.length > 18 ? `${j.title.slice(0, 17)}…` : j.title, value: j._count.applications })).filter((d) => d.value > 0);
  const hires = applications.filter((a) => a.status === 'HIRED').length;
  const conversion = applications.length ? Math.round((hires / applications.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Recruitment analytics</h1>
        <p className="mt-1 text-sm text-slate-600">Real numbers from your own listings.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Applications" value={applications.length} />
        <StatCard label="Interviews" value={interviews} tone="amber" />
        <StatCard label="Hires" value={hires} tone="mint" />
        <StatCard label="Offer-to-hire rate" value={`${conversion}%`} tone="violet" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="card-pad">
          <SectionTitle title="Pipeline by stage" />
          <StageChart data={stageData} />
        </Card>
        <Card className="card-pad">
          <SectionTitle title="Applications by job" />
          {jobData.length ? <JobsPie data={jobData} /> : <p className="text-sm text-slate-500">No applications yet.</p>}
        </Card>
      </div>
      <Card className="card-pad">
        <SectionTitle title="Job performance" />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Role</th><th>Status</th><th>Views</th><th>Applicants</th><th>Views per applicant</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="font-medium text-slate-900">{j.title}</td>
                  <td className="text-slate-600">{STATUS_LABELS[j.status] ?? j.status}</td>
                  <td>{j.views}</td>
                  <td>{j._count.applications}</td>
                  <td>{j._count.applications ? Math.round(j.views / j._count.applications) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
