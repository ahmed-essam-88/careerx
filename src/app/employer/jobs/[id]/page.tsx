import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { updateJobAction } from '@/app/actions/employer';
import { JobForm } from '@/components/JobForm';
import { Alert, Badge, Card, SectionTitle } from '@/components/ui';
import { STATUS_LABELS, timeAgo , statusLabel} from '@/lib/utils';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Edit job' };

export default async function EditJobPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (!membership) redirect('/employer/onboarding');
  const job = await prisma.job.findFirst({ where: { id, companyId: membership.companyId } });
  if (!job) notFound();

  const applications = await prisma.application.findMany({ where: { jobId: job.id }, include: { user: true }, orderBy: { createdAt: 'desc' } });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{job.title}</h1>
          <p className="text-sm text-slate-600">{t(lang, `${applications.length} applicants · ${job.views} views`, `${applications.length} متقدم · ${job.views} مشاهدة`)}</p>
        </div>
        <div className="flex gap-2">
          <Badge tone={job.status === 'PUBLISHED' ? 'mint' : job.status === 'CLOSED' ? 'rose' : 'slate'}>{statusLabel(job.status, lang)}</Badge>
          <Link href={`/dashboard/jobs/${job.id}`} className="btn-secondary btn-sm">{t(lang, "Public page", "الصفحة العامة")}</Link>
        </div>
      </div>
      {query.message ? <Alert tone="success">{query.message}</Alert> : null}
      {query.error ? <Alert tone="error">{query.error}</Alert> : null}

      <Card className="card-pad"><JobForm action={updateJobAction} job={job} submitLabel="Save changes" /></Card>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Applicants", "المتقدمين")} />
        {applications.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No applications yet.", "مفيش طلبات لسه.")}</p> : (
          <div className="space-y-2">
            {applications.map((a) => (
              <Link key={a.id} href={`/employer/applications/${a.id}`} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 hover:border-brand-300">
                <div>
                  <p className="text-sm font-medium text-slate-800">{a.user.name}</p>
                  <p className="text-xs text-slate-500">{a.user.headline ?? a.user.email} · {t(lang, 'applied', 'قدّم')} {timeAgo(a.createdAt, lang)}</p>
                </div>
                <Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' ? 'rose' : 'brand'}>{statusLabel(a.status, lang)}</Badge>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
