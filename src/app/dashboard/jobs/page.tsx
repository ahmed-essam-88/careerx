import Link from 'next/link';
import { Search, MapPin, Briefcase, Bookmark, SlidersHorizontal } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { csvToList, formatDate, truncate , enumLabel} from '@/lib/utils';
import { toggleSaveJobAction } from '@/app/actions/jobs';
import { Badge, Card, EmptyState, Pagination, SampleDataNotice } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Find jobs' };

const LEVELS = ['INTERN', 'ENTRY', 'MID', 'SENIOR', 'LEAD'];
const TYPES = ['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE'];

export default async function JobsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const perPage = 10;

  const where: Prisma.JobWhereInput = { status: 'PUBLISHED' };
  if (params.q) {
    where.OR = [
      { title: { contains: params.q } },
      { description: { contains: params.q } },
      { skillsCsv: { contains: params.q } },
      { company: { name: { contains: params.q } } },
    ];
  }
  if (params.category) where.category = params.category;
  if (params.location) where.location = { contains: params.location };
  if (params.level && LEVELS.includes(params.level)) where.experienceLevel = params.level;
  if (params.type && TYPES.includes(params.type)) where.employmentType = params.type;
  if (params.remote === '1') where.remote = true;

  const [total, jobs, categories, saved] = await Promise.all([
    prisma.job.count({ where }),
    prisma.job.findMany({
      where,
      include: { company: true, _count: { select: { applications: true } } },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.job.findMany({ where: { status: 'PUBLISHED' }, select: { category: true }, distinct: ['category'] }),
    prisma.savedJob.findMany({ where: { userId: user.id }, select: { jobId: true } }),
  ]);
  const savedIds = new Set(saved.map((s) => s.jobId));
  const pages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Find jobs", "دوّر على وظائف")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, `${total} open roles · filter by location, skills, category and level`, `${total} وظيفة مفتوحة · فلتر بالمكان والمهارات والتصنيف والمستوى`)}</p>
      </div>

      <SampleDataNotice compact />

      <Card className="card-pad">
        <form className="grid gap-3 md:grid-cols-4">
          <label className="relative block">
            <span className="label">{t(lang, "Keywords", "كلمات مفتاحية")}</span>
            <Search size={15} className="pointer-events-none absolute left-3 top-[34px] text-slate-400" />
            <input name="q" defaultValue={params.q ?? ''} className="input pl-9" placeholder={t(lang, "Title, skill or company", "المسمى أو المهارة أو الشركة")} />
          </label>
          <label className="block">
            <span className="label">{t(lang, "Location", "المكان")}</span>
            <input name="location" defaultValue={params.location ?? ''} className="input" placeholder="Cairo" />
          </label>
          <label className="block">
            <span className="label">{t(lang, "Category", "التصنيف")}</span>
            <select name="category" defaultValue={params.category ?? ''} className="select">
              <option value="">{t(lang, "All categories", "كل التصنيفات")}</option>
              {categories.map((c) => <option key={c.category} value={c.category}>{c.category}</option>)}
            </select>
          </label>
          <div className="flex items-end"><button className="btn-primary w-full"><SlidersHorizontal size={15} /> {t(lang, "Filter", "فلتر")}</button></div>
          <label className="block">
            <span className="label">{t(lang, "Level", "المستوى")}</span>
            <select name="level" defaultValue={params.level ?? ''} className="select">
              <option value="">{t(lang, "Any level", "أي مستوى")}</option>
              {LEVELS.map((l) => <option key={l} value={l}>{enumLabel(l, lang)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">{t(lang, "Type", "النوع")}</span>
            <select name="type" defaultValue={params.type ?? ''} className="select">
              <option value="">{t(lang, "Any type", "أي نوع")}</option>
              {TYPES.map((t) => <option key={t} value={t}>{enumLabel(t, lang)}</option>)}
            </select>
          </label>
          <label className="flex items-end gap-2 pb-2 text-sm text-slate-700">
            <input type="checkbox" name="remote" value="1" defaultChecked={params.remote === '1'} className="h-4 w-4 rounded border-slate-300" /> {t(lang, "Remote only", "عن بعد فقط")}
          </label>
          <div className="flex items-end"><Link href="/dashboard/jobs" className="btn-ghost btn-sm">{t(lang, "Reset", "إعادة تعيين")}</Link></div>
        </form>
      </Card>

      {jobs.length === 0 ? (
        <EmptyState title={t(lang, "No jobs match those filters", "مفيش وظائف مطابقة للفلاتر دي")} body={t(lang, "Try fewer filters, or search for a skill instead of a job title.", "جرّب فلاتر أقل، أو ابحث بمهارة بدل المسمى الوظيفي.")} action={<Link href="/dashboard/jobs" className="btn-secondary btn-sm">{t(lang, "Clear filters", "امسح الفلاتر")}</Link>} />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const skills = csvToList(job.skillsCsv);
            return (
              <Card key={job.id} className="card-pad transition hover:border-brand-200">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/dashboard/jobs/${job.id}`} className="text-base font-semibold text-slate-900 hover:text-brand-700">{job.title}</Link>
                      {job.isSample ? <Badge tone="amber">{t(lang, "sample", "تجريبي")}</Badge> : null}
                      {job.featured ? <Badge tone="violet">{t(lang, "featured", "مميزة")}</Badge> : null}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">{job.company.name}{job.company.verificationStatus === 'VERIFIED' ? t(lang, ' · verified', ' · موثقة') : ''}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><MapPin size={12} /> {job.location}{job.remote ? t(lang, ' · remote', ' · عن بعد') : ''}</span>
                      <span className="inline-flex items-center gap-1"><Briefcase size={12} /> {enumLabel(job.employmentType, lang)} · {enumLabel(job.experienceLevel, lang)}</span>
                      <span>{t(lang, 'Posted', 'نُشر')} {formatDate(job.createdAt)}</span>
                      <span>{t(lang, `${job._count.applications} applicants`, `${job._count.applications} متقدم`)}</span>
                    </div>
                    {skills.length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {skills.slice(0, 6).map((s) => <span key={s} className="badge-slate">{s}</span>)}
                      </div>
                    ) : null}
                    <p className="mt-2 text-sm text-slate-600">{truncate(job.description, 180)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <form action={toggleSaveJobAction}>
                      <input type="hidden" name="jobId" value={job.id} />
                      <input type="hidden" name={t(lang, "back", "رجوع")} value="/dashboard/jobs" />
                      <button className={`btn-secondary btn-sm ${savedIds.has(job.id) ? 'text-brand-700' : ''}`}>
                        <Bookmark size={13} fill={savedIds.has(job.id) ? 'currentColor' : 'none'} /> {savedIds.has(job.id) ? t(lang, 'Saved', 'محفوظة') : t(lang, 'Save', 'احفظ')}
                      </button>
                    </form>
                    <Link href={`/dashboard/jobs/${job.id}`} className="btn-primary btn-sm">{t(lang, "View role", "اعرض الوظيفة")}</Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Pagination page={page} pages={pages} basePath="/dashboard/jobs" query={{ q: params.q, location: params.location, category: params.category, level: params.level, type: params.type, remote: params.remote }} />
    </div>
  );
}
