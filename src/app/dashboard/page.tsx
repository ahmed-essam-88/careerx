import Link from 'next/link';
import {
  ArrowRight, Briefcase, CalendarClock, FileText, Sparkles, Bookmark, ClipboardList,
  Target, CheckCircle2, Circle,
} from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getAccount } from '@/lib/account';
import { readProfile, completeness } from '@/lib/profile';
import { csvToList, formatDateTime, timeAgo, STATUS_LABELS } from '@/lib/utils';
import { Alert, Badge, Card, EmptyState, SectionTitle, StatCard } from '@/components/ui';

export const metadata = { title: 'Overview' };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ welcome?: string; error?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const account = await getAccount(user);

  const [profileRow, skills, cvs, applications, savedCount, upcoming, notifications] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.userSkill.findMany({ where: { userId: user.id }, include: { skill: true } }),
    prisma.cv.findMany({ where: { userId: user.id }, orderBy: { updatedAt: 'desc' }, take: 3 }),
    prisma.application.findMany({
      where: { userId: user.id },
      include: { job: { include: { company: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 5,
    }),
    prisma.savedJob.count({ where: { userId: user.id } }),
    prisma.interview.findMany({
      where: { application: { userId: user.id }, scheduledAt: { gte: new Date() }, status: 'SCHEDULED' },
      include: { application: { include: { job: { include: { company: true } } } } },
      orderBy: { scheduledAt: 'asc' },
      take: 3,
    }),
    prisma.notification.findMany({ where: { userId: user.id, readAt: null }, orderBy: { createdAt: 'desc' }, take: 4 }),
  ]);

  const profile = readProfile(profileRow);
  const progress = completeness(user, profile, { skillCount: skills.length, cvCount: cvs.length });
  const appliedIds = applications.map((a) => a.jobId);
  const recommended = await prisma.job.findMany({
    where: { status: 'PUBLISHED', id: { notIn: appliedIds.length ? appliedIds : ['none'] } },
    include: { company: true },
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    take: 4,
  });

  const activeApplications = applications.filter((a) => !['HIRED', 'REJECTED', 'WITHDRAWN'].includes(a.status));
  const skillNames = skills.map((s) => s.skill.name);

  return (
    <div className="space-y-6">
      {params.welcome ? (
        <Alert tone="success" title="Your account is ready">
          Add your profile details first - the CV builder and AI assistant both read from them.
        </Alert>
      ) : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Hello, {user.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {account.plan.name} plan · {account.aiLeft} AI runs left this month
            {user.openToWork ? ' · open to work' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/cv" className="btn-secondary"><FileText size={15} /> CV builder</Link>
          <Link href="/dashboard/jobs" className="btn-primary"><Briefcase size={15} /> Find jobs</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active applications" value={activeApplications.length} hint={`${applications.length} total`} icon={<ClipboardList size={18} />} />
        <StatCard label="Upcoming interviews" value={upcoming.length} hint={upcoming[0] ? formatDateTime(upcoming[0].scheduledAt) : 'None scheduled'} icon={<CalendarClock size={18} />} tone="amber" />
        <StatCard label="Saved jobs" value={savedCount} hint="Shortlist" icon={<Bookmark size={18} />} tone="violet" />
        <StatCard label="AI runs left" value={account.aiLeft} hint={`${account.plan.aiRunsPerMonth} per month`} icon={<Sparkles size={18} />} tone="mint" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="card-pad lg:col-span-2">
          <SectionTitle title="Recent applications" subtitle="Every stage change is recorded" action={<Link href="/dashboard/applications" className="text-sm text-brand-700 hover:underline">View all</Link>} />
          {applications.length === 0 ? (
            <EmptyState title="No applications yet" body="Find a role you like and apply with a saved CV." action={<Link href="/dashboard/jobs" className="btn-primary btn-sm">Browse jobs</Link>} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Role</th><th>Company</th><th>Stage</th><th>Updated</th></tr></thead>
                <tbody>
                  {applications.map((a) => (
                    <tr key={a.id}>
                      <td className="font-medium text-slate-900"><Link href={`/dashboard/applications/${a.id}`} className="hover:underline">{a.job.title}</Link></td>
                      <td className="text-slate-600">{a.job.company.name}</td>
                      <td><Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' ? 'rose' : 'brand'}>{STATUS_LABELS[a.status] ?? a.status}</Badge></td>
                      <td className="text-slate-500">{timeAgo(a.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="card-pad">
          <SectionTitle title="Profile strength" subtitle={`${progress.percent}% complete`} />
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-500" style={{ width: `${progress.percent}%` }} />
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {progress.missing.slice(0, 5).map((item) => (
              <li key={item} className="flex items-start gap-2 text-slate-600"><Circle size={14} className="mt-0.5 text-slate-300" /> {item}</li>
            ))}
            {progress.missing.length === 0 ? (
              <li className="flex items-center gap-2 text-emerald-700"><CheckCircle2 size={15} /> Profile complete - keep it updated.</li>
            ) : null}
          </ul>
          <Link href="/dashboard/profile" className="btn-secondary mt-4 w-full">Edit profile</Link>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="card-pad">
          <SectionTitle title="AI career assistant" subtitle="Grounded in your profile" />
          <div className="space-y-2">
            {[
              ['CV feedback', '/dashboard/ai?tool=cv-review'],
              ['Skills gap', '/dashboard/ai?tool=skills-gap'],
              ['Interview prep', '/dashboard/ai?tool=interview-prep'],
            ].map(([label, href]) => (
              <Link key={label} href={href} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300 hover:bg-brand-50/40">
                <span>{label}</span><ArrowRight size={15} className="text-slate-400" />
              </Link>
            ))}
          </div>
          <Link href="/dashboard/ai" className="btn-primary mt-4 w-full"><Sparkles size={15} /> Open assistant</Link>
        </Card>

        <Card className="card-pad">
          <SectionTitle title="Skills snapshot" subtitle={`${skills.length} on your profile`} />
          {skills.length === 0 ? (
            <p className="text-sm text-slate-600">Add skills and take an assessment to earn a verified certificate.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.slice(0, 10).map((s) => (
                <Badge key={s.id} tone={s.verified ? 'mint' : 'slate'}>{s.skill.name} · {s.level}/5</Badge>
              ))}
            </div>
          )}
          <Link href="/dashboard/skills" className="btn-secondary mt-4 w-full"><Target size={15} /> Skills & learning</Link>
        </Card>

        <Card className="card-pad">
          <SectionTitle title="Notifications" action={<Link href="/dashboard/notifications" className="text-sm text-brand-700 hover:underline">All</Link>} />
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing new.</p>
          ) : (
            <ul className="space-y-3">
              {notifications.map((n) => (
                <li key={n.id} className="text-sm">
                  <p className="font-medium text-slate-800">{n.title}</p>
                  <p className="text-xs text-slate-500">{timeAgo(n.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {upcoming.length ? (
        <Card className="card-pad">
          <SectionTitle title="Upcoming interviews" />
          <div className="space-y-2">
            {upcoming.map((i) => (
              <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{i.application.job.title}</p>
                  <p className="text-xs text-slate-500">{i.application.job.company.name} · {i.mode.toLowerCase()}{i.location ? ` · ${i.location}` : ''}</p>
                </div>
                <span className="text-slate-700">{formatDateTime(i.scheduledAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <Card className="card-pad">
        <SectionTitle title="Recommended for you" subtitle="Published roles that match the skills on your profile" action={<Link href="/dashboard/jobs" className="text-sm text-brand-700 hover:underline">Search all</Link>} />
        {recommended.length === 0 ? (
          <p className="text-sm text-slate-500">No published roles yet. Employers publish here, and the seed script adds sample roles you can explore.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {recommended.map((job) => {
              const jobSkills = csvToList(job.skillsCsv);
              const overlap = jobSkills.filter((s) => skillNames.some((n) => n.toLowerCase() === s.toLowerCase())).length;
              return (
                <Link key={job.id} href={`/dashboard/jobs/${job.id}`} className="rounded-lg border border-slate-200 p-3 transition hover:border-brand-300 hover:bg-brand-50/30">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                    {job.isSample ? <span className="badge-amber">sample</span> : null}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{job.company.name} · {job.location}{job.remote ? ' · remote' : ''}</p>
                  <p className="mt-2 text-xs text-slate-600">{overlap > 0 ? `${overlap} of ${jobSkills.length} listed skills match your profile` : 'New role'}</p>
                </Link>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
