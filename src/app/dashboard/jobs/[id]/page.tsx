import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Briefcase, CalendarDays, Building2, Bookmark, Sparkles, Flag, ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { applyAction, toggleSaveJobAction } from '@/app/actions/jobs';
import { reportAction } from '@/app/actions/reports';
import { csvToList, formatDate, STATUS_LABELS , statusLabel, enumLabel} from '@/lib/utils';
import { Alert, Badge, Card, Field, SectionTitle, SampleDataNotice } from '@/components/ui';
import { UploadField } from '@/components/UploadField';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Job details' };

export default async function JobDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; message?: string }> }) {
  const lang = await getLang();
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();

  const job = await prisma.job.findUnique({
    where: { id },
    include: { company: true, _count: { select: { applications: true } } },
  });
  if (!job || (job.status !== 'PUBLISHED' && job.status !== 'CLOSED')) notFound();

  const [application, saved, cvs, similar] = await Promise.all([
    prisma.application.findUnique({ where: { jobId_userId: { jobId: job.id, userId: user.id } } }),
    prisma.savedJob.findUnique({ where: { userId_jobId: { userId: user.id, jobId: job.id } } }),
    prisma.cv.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }] }),
    prisma.job.findMany({ where: { status: 'PUBLISHED', id: { not: job.id }, category: job.category }, take: 3, include: { company: true } }),
  ]);

  if (job.status === 'PUBLISHED') {
    await prisma.job.update({ where: { id: job.id }, data: { views: { increment: 1 } } }).catch(() => {});
  }

  const skills = csvToList(job.skillsCsv);

  return (
    <div className="space-y-5">
      <Link href="/dashboard/jobs" className="btn-ghost btn-sm"><ArrowLeft size={14} /> {t(lang, "All jobs", "كل الوظائف")}</Link>
      {query.error ? <Alert tone="error">{query.error}</Alert> : null}
      {query.message ? <Alert tone="success">{query.message}</Alert> : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Card className="card-pad">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-semibold text-slate-900">{job.title}</h1>
                  {job.isSample ? <Badge tone="amber">{t(lang, "sample", "تجريبي")}</Badge> : null}
                  {job.status === 'CLOSED' ? <Badge tone="rose">{t(lang, "closed", "مقفول")}</Badge> : null}
                </div>
                <p className="mt-1 text-sm text-slate-600">{job.company.name}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><MapPin size={12} /> {job.location}{job.remote ? t(lang, ' · remote', ' · عن بعد') : ''}</span>
                  <span className="inline-flex items-center gap-1"><Briefcase size={12} /> {enumLabel(job.employmentType, lang)} · {enumLabel(job.experienceLevel, lang)}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays size={12} /> {t(lang, 'Posted', 'نُشر')} {formatDate(job.createdAt)}</span>
                  {job.salaryMin || job.salaryMax ? (
                    <span>{job.salaryMin ? `${job.salaryMin.toLocaleString()} ` : ''}{job.salaryMax ? `- ${job.salaryMax.toLocaleString()} ` : ''}{job.currency} {t(lang, '/ month', '/ شهر')}</span>
                  ) : null}
                </div>
              </div>
              <form action={toggleSaveJobAction}>
                <input type="hidden" name="jobId" value={job.id} />
                <input type="hidden" name={t(lang, "back", "رجوع")} value={`/dashboard/jobs/${job.id}`} />
                <button className="btn-secondary btn-sm"><Bookmark size={13} fill={saved ? 'currentColor' : 'none'} /> {saved ? t(lang, 'Saved', 'محفوظة') : t(lang, 'Save', 'احفظ')}</button>
              </form>
            </div>

            {job.isSample ? <div className="mt-4"><SampleDataNotice /></div> : null}

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-700">
              <div>
                <h2 className="mb-1 text-sm font-semibold text-slate-900">{t(lang, "About the role", "عن الوظيفة")}</h2>
                <p className="whitespace-pre-line">{job.description}</p>
              </div>
              {job.responsibilities ? (
                <div>
                  <h2 className="mb-1 text-sm font-semibold text-slate-900">{t(lang, "Responsibilities", "المسؤوليات")}</h2>
                  <p className="whitespace-pre-line">{job.responsibilities}</p>
                </div>
              ) : null}
              {job.requirements ? (
                <div>
                  <h2 className="mb-1 text-sm font-semibold text-slate-900">{t(lang, "Requirements", "المتطلبات")}</h2>
                  <p className="whitespace-pre-line">{job.requirements}</p>
                </div>
              ) : null}
              {skills.length ? (
                <div>
                  <h2 className="mb-2 text-sm font-semibold text-slate-900">{t(lang, "Skills", "المهارات")}</h2>
                  <div className="flex flex-wrap gap-1.5">{skills.map((s) => <span key={s} className="badge-brand">{s}</span>)}</div>
                </div>
              ) : null}
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              <Link href={`/dashboard/ai?tool=jd-analysis&jobId=${job.id}`} className="btn-secondary btn-sm"><Sparkles size={13} /> {t(lang, "Analyse with AI", "حلّل بالمساعد")}</Link>
              <Link href={`/dashboard/ai?tool=cover-letter&jobId=${job.id}`} className="btn-secondary btn-sm">{t(lang, "Draft a cover letter", "اكتب مسودة خطاب التقديم")}</Link>
              <form action={reportAction}>
                <input type="hidden" name="targetType" value="JOB" />
                <input type="hidden" name="targetId" value={job.id} />
                <input type="hidden" name="reason" value="Reported from job page" />
                <input type="hidden" name={t(lang, "back", "رجوع")} value={`/dashboard/jobs/${job.id}`} />
                <button className="btn-ghost btn-sm text-slate-500"><Flag size={13} /> {t(lang, "Report this listing", "بلّغ عن الإعلان ده")}</button>
              </form>
            </div>
          </Card>

          {similar.length ? (
            <Card className="card-pad">
              <SectionTitle title={t(lang, "Similar roles", "وظائف مشابهة")} />
              <div className="space-y-2">
                {similar.map((s) => (
                  <Link key={s.id} href={`/dashboard/jobs/${s.id}`} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300">
                    <span>{s.title} · <span className="text-slate-500">{s.company.name}</span></span>
                    <span className="text-xs text-slate-400">{s.location}</span>
                  </Link>
                ))}
              </div>
            </Card>
          ) : null}
        </div>

        <div className="space-y-5">
          <Card className="card-pad">
            <SectionTitle title={application ? 'Your application' : 'Apply'} subtitle={application ? `Status: ${statusLabel(application.status, lang)}` : `${job._count.applications} applicants so far`} />
            {application ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">{t(lang, `You applied ${formatDate(application.createdAt)}. Track every stage from your applications page.`, `قدّمت في ${formatDate(application.createdAt)}. تابع كل مرحلة من صفحة طلباتك.`)}</p>
                <Link href={`/dashboard/applications/${application.id}`} className="btn-primary w-full">{t(lang, "View application", "اعرض الطلب")}</Link>
              </div>
            ) : job.status !== 'PUBLISHED' ? (
              <p className="text-sm text-slate-600">{t(lang, "This role is closed and no longer accepts applications.", "الوظيفة دي مقفولة ومش بتقبل طلبات جديدة.")}</p>
            ) : (
              <form action={applyAction} className="space-y-3">
                <input type="hidden" name="jobId" value={job.id} />
                <Field label={t(lang, "CV", "السيرة")} htmlFor="cvId" hint={cvs.length ? undefined : 'Create a CV first to attach one - you can still apply.'}>
                  <select id="cvId" name="cvId" className="select" defaultValue={cvs.find((c) => c.isDefault)?.id ?? cvs[0]?.id ?? ''}>
                    <option value="">{t(lang, "No CV attached", "مفيش سيرة مرفقة")}</option>
                    {cvs.map((cv) => <option key={cv.id} value={cv.id}>{cv.title}{cv.isDefault ? t(lang, ' (default)', ' (افتراضي)') : ''}</option>)}
                  </select>
                </Field>
                <Field label={t(lang, "Cover letter", "خطاب التقديم")} htmlFor="coverLetter" hint={t(lang, "Optional. AI can draft one, but review it first.", "اختياري. المساعد يقدر يكتب مسودة، بس راجعها الأول.")}>
                  <textarea id="coverLetter" name="coverLetter" className="textarea" rows={5} placeholder={t(lang, "Why you are a good fit", "ليه إنت مناسب")} />
                </Field>
                <UploadField />
                <button className="btn-primary w-full">{t(lang, "Submit application", "قدّم الطلب")}</button>
                <p className="text-xs text-slate-500">{t(lang, "Your profile and chosen CV are shared with this employer only.", "بياناتك والسيرة اللي اخترتها بتتشارك مع صاحب العمل ده بس.")}</p>
              </form>
            )}
          </Card>

          <Card className="card-pad">
            <div className="flex items-center gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-slate-600"><Building2 size={18} /></span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{job.company.name}</p>
                <p className="text-xs text-slate-500">{job.company.industry ?? t(lang, 'Company', 'شركة')}{job.company.size ? ` · ${job.company.size}` : ''}</p>
              </div>
            </div>
            {job.company.about ? <p className="mt-3 text-sm text-slate-600">{job.company.about}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {job.company.verificationStatus === 'VERIFIED' ? <Badge tone="mint">{t(lang, "Verified company", "شركة موثقة")}</Badge> : <Badge>{t(lang, "Not verified", "مش موثقة")}</Badge>}
              {job.company.website ? <a href={job.company.website} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">{t(lang, "Website", "الموقع")}</a> : null}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
