import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { setJobStatusAction } from '@/app/actions/employer';
import { formatDate, STATUS_LABELS , statusLabel} from '@/lib/utils';
import { Alert, Badge, Card, EmptyState } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Job listings' };

export default async function EmployerJobsPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (!membership) redirect('/employer/onboarding');
  const jobs = await prisma.job.findMany({ where: { companyId: membership.companyId }, include: { _count: { select: { applications: true } } }, orderBy: { createdAt: 'desc' } });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Job listings", "قوائم الوظائف")}</h1>
          <p className="mt-1 text-sm text-slate-600">{t(lang, `${jobs.length} listings`, `${jobs.length} إعلان`)}</p>
        </div>
        <Link href="/employer/jobs/new" className="btn-primary">{t(lang, "Post a job", "انشر وظيفة")}</Link>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      {jobs.length === 0 ? (
        <EmptyState title={t(lang, "No jobs yet", "مفيش وظائف لسه")} body={t(lang, "Publish your first role to start receiving applications.", "انشر أول وظيفة عشان تبدأ تستقبل طلبات.")} action={<Link href="/employer/jobs/new" className="btn-primary btn-sm">{t(lang, "Post a job", "انشر وظيفة")}</Link>} />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Card key={job.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Link href={`/employer/jobs/${job.id}`} className="text-base font-semibold text-slate-900 hover:text-brand-700">{job.title}</Link>
                    <Badge tone={job.status === 'PUBLISHED' ? 'mint' : job.status === 'CLOSED' ? 'rose' : 'slate'}>{statusLabel(job.status, lang)}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{job.location}{job.remote ? ' · remote' : ''} · {job._count.applications} applicant{job._count.applications === 1 ? '' : 's'} · {job.views} views · created {formatDate(job.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/dashboard/jobs/${job.id}`} className="btn-secondary btn-sm">{t(lang, "View public page", "اعرض الصفحة العامة")}</Link>
                  <Link href={`/employer/jobs/${job.id}`} className="btn-secondary btn-sm">{t(lang, "Edit", "تعديل")}</Link>
                  <form action={setJobStatusAction}>
                    <input type="hidden" name="id" value={job.id} />
                    <input type="hidden" name="status" value={job.status === 'PUBLISHED' ? 'CLOSED' : 'PUBLISHED'} />
                    <button className="btn-ghost btn-sm">{job.status === 'PUBLISHED' ? t(lang, 'Close', 'قفل') : t(lang, 'Publish', 'نشر')}</button>
                  </form>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
