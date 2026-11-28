import Link from 'next/link';
import { Search, MapPin, Briefcase, Bookmark, SlidersHorizontal } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { csvToList, formatDate, truncate } from '@/lib/utils';
import { toggleSaveJobAction } from '@/app/actions/jobs';
import { Badge, Card, EmptyState, Pagination, SampleDataNotice } from '@/components/ui';

export const metadata = { title: 'Find jobs' };

const LEVELS = ['INTERN', 'ENTRY', 'MID', 'SENIOR', 'LEAD'];
const TYPES = ['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE'];

export default async function JobsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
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
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Find jobs</h1>
        <p className="mt-1 text-sm text-slate-600">{total} open role{total === 1 ? '' : 's'} · filter by location, skills, category and level</p>
      </div>

      <SampleDataNotice compact />

      <Card className="card-pad">
        <form className="grid gap-3 md:grid-cols-4">
          <label className="relative block">
            <span className="label">Keywords</span>
            <Search size={15} className="pointer-events-none absolute left-3 top-[34px] text-slate-400" />
            <input name="q" defaultValue={params.q ?? ''} className="input pl-9" placeholder="Title, skill or company" />
          </label>
          <label className="block">
            <span className="label">Location</span>
            <input name="location" defaultValue={params.location ?? ''} className="input" placeholder="Cairo" />
          </label>
          <label className="block">
            <span className="label">Category</span>
            <select name="category" defaultValue={params.category ?? ''} className="select">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.category} value={c.category}>{c.category}</option>)}
            </select>
          </label>
          <div className="flex items-end"><button className="btn-primary w-full"><SlidersHorizontal size={15} /> Filter</button></div>
          <label className="block">
            <span className="label">Level</span>
            <select name="level" defaultValue={params.level ?? ''} className="select">
              <option value="">Any level</option>
              {LEVELS.map((l) => <option key={l} value={l}>{l.charAt(0) + l.slice(1).toLowerCase()}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">Type</span>
            <select name="type" defaultValue={params.type ?? ''} className="select">
              <option value="">Any type</option>
              {TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ').toLowerCase()}</option>)}
            </select>
          </label>
          <label className="flex items-end gap-2 pb-2 text-sm text-slate-700">
            <input type="checkbox" name="remote" value="1" defaultChecked={params.remote === '1'} className="h-4 w-4 rounded border-slate-300" /> Remote only
          </label>
          <div className="flex items-end"><Link href="/dashboard/jobs" className="btn-ghost btn-sm">Reset</Link></div>
        </form>
      </Card>

      {jobs.length === 0 ? (
        <EmptyState title="No jobs match those filters" body="Try fewer filters, or search for a skill instead of a job title." action={<Link href="/dashboard/jobs" className="btn-secondary btn-sm">Clear filters</Link>} />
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
                      {job.isSample ? <Badge tone="amber">sample</Badge> : null}
                      {job.featured ? <Badge tone="violet">featured</Badge> : null}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">{job.company.name}{job.company.verificationStatus === 'VERIFIED' ? ' · verified' : ''}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><MapPin size={12} /> {job.location}{job.remote ? ' · remote' : ''}</span>
                      <span className="inline-flex items-center gap-1"><Briefcase size={12} /> {job.employmentType.replace('_', ' ').toLowerCase()} · {job.experienceLevel.toLowerCase()}</span>
                      <span>Posted {formatDate(job.createdAt)}</span>
                      <span>{job._count.applications} applicant{job._count.applications === 1 ? '' : 's'}</span>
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
                      <input type="hidden" name="back" value="/dashboard/jobs" />
                      <button className={`btn-secondary btn-sm ${savedIds.has(job.id) ? 'text-brand-700' : ''}`}>
                        <Bookmark size={13} fill={savedIds.has(job.id) ? 'currentColor' : 'none'} /> {savedIds.has(job.id) ? 'Saved' : 'Save'}
                      </button>
                    </form>
                    <Link href={`/dashboard/jobs/${job.id}`} className="btn-primary btn-sm">View role</Link>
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
