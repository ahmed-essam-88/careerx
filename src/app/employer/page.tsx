import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Briefcase, Users, CalendarClock, Eye } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { timeAgo, STATUS_LABELS , statusLabel, enumLabel} from '@/lib/utils';
import { Alert, Badge, Card, EmptyState, SectionTitle, StatCard } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Employer overview' };

export default async function EmployerHome({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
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
        <Link href="/employer/jobs/new" className="btn-primary">{t(lang, "Post a job", "انشر وظيفة")}</Link>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      {membership.company.verificationStatus !== 'VERIFIED' ? (
        <Alert tone="warn" title={t(lang, "Verification pending", "التوثيق معلّق")}>
          {t(lang, "An administrator is reviewing this company. Until it is verified you can publish one job. Add a website and a full description to speed up review.", "الإدارة بتراجع الشركة. لحد التوثيق تقدر تنشر وظيفة واحدة. ضيف موقع ووصف كامل عشان تسرّع المراجعة.")}
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t(lang, "Published jobs", "وظائف منشورة")} value={published.length} hint={`${jobs.length} total`} icon={<Briefcase size={18} />} />
        <StatCard label={t(lang, "Applicants", "المتقدمين")} value={totalApplicants} hint={t(lang, "Across all roles", "كل الوظائف")} icon={<Users size={18} />} tone="violet" />
        <StatCard label={t(lang, "Interviews ahead", "مقابلات قادمة")} value={interviews.length} hint={interviews[0] ? timeAgo(interviews[0].scheduledAt, lang) : 'None scheduled'} icon={<CalendarClock size={18} />} tone="amber" />
        <StatCard label={t(lang, "Job views", "مشاهدات الوظيفة")} value={jobs.reduce((s, j) => s + j.views, 0)} hint={t(lang, "All time", "كل الفترات")} icon={<Eye size={18} />} tone="mint" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="card-pad">
          <SectionTitle title={t(lang, "Latest applicants", "آخر المتقدمين")} action={<Link href="/employer/applications" className="text-sm text-brand-700 hover:underline">{t(lang, "All", "الكل")}</Link>} />
          {applications.length === 0 ? <EmptyState title={t(lang, "No applicants yet", "مفيش متقدمين لسه")} body={t(lang, "Publish a job and applications will appear here.", "انشر وظيفة والطلبات هتظهر هنا.")} /> : (
            <div className="space-y-2">
              {applications.map((a) => (
                <Link key={a.id} href={`/employer/applications/${a.id}`} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 hover:border-brand-300">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{a.user.name}</p>
                    <p className="text-xs text-slate-500">{a.job.title} · {timeAgo(a.createdAt, lang)}</p>
                  </div>
                  <Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' ? 'rose' : 'brand'}>{statusLabel(a.status, lang)}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="card-pad">
          <SectionTitle title={t(lang, "Upcoming interviews", "مقابلات قادمة")} />
          {interviews.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No interviews scheduled.", "مفيش مقابلات متحددة.")}</p> : (
            <div className="space-y-2">
              {interviews.map((i) => (
                <div key={i.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <p className="font-medium text-slate-800">{i.application.user.name} · {i.application.job.title}</p>
                  <p className="text-xs text-slate-500">{i.scheduledAt.toLocaleString()} · {enumLabel(i.mode, lang)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Your jobs", "وظائفك")} action={<Link href="/employer/jobs" className="text-sm text-brand-700 hover:underline">{t(lang, "Manage", "إدارة")}</Link>} />
        {jobs.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No jobs yet.", "مفيش وظائف لسه.")}</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t(lang, "Role", "الدور")}</th><th>{t(lang, "Status", "الحالة")}</th><th>{t(lang, "Applicants", "المتقدمين")}</th><th>{t(lang, "Views", "المشاهدات")}</th></tr></thead>
              <tbody>
                {jobs.slice(0, 6).map((j) => (
                  <tr key={j.id}>
                    <td className="font-medium text-slate-900"><Link href={`/employer/jobs/${j.id}`} className="hover:underline">{j.title}</Link></td>
                    <td><Badge tone={j.status === 'PUBLISHED' ? 'mint' : j.status === 'CLOSED' ? 'rose' : 'slate'}>{statusLabel(j.status, lang)}</Badge></td>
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
