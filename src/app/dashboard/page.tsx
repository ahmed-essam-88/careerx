import Link from 'next/link';
import {
  ArrowRight, Briefcase, CalendarClock, FileText, Sparkles, Bookmark, ClipboardList,
  Target, CheckCircle2, Circle,
} from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getAccount } from '@/lib/account';
import { readProfile, completeness } from '@/lib/profile';
import { csvToList, formatDateTime, timeAgo, STATUS_LABELS , statusLabel, enumLabel} from '@/lib/utils';
import { Alert, Badge, Card, EmptyState, SectionTitle, StatCard } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Overview' };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ welcome?: string; error?: string }> }) {
  const lang = await getLang();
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
  const progress = completeness(user, profile, { skillCount: skills.length, cvCount: cvs.length }, lang);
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
        <Alert tone="success" title={t(lang, "Your account is ready", "حسابك جاهز")}>
          {t(lang, "Add your profile details first - the CV builder and the assistant both read from them.", "كمّل بياناتك الأول، لأن محرر السيرة والمساعد بيقروا منها.")}
        </Alert>
      ) : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Hello,", "أهلاً،")} {user.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {account.plan.name} {t(lang, 'plan', 'خطة')} · {account.aiLeft} {t(lang, "assistant runs left this month", "محاولة مساعد متبقية هذا الشهر")}
            {user.openToWork ? t(lang, ' · open to work', ' · متاح للعمل') : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/cv" className="btn-secondary"><FileText size={15} /> {t(lang, "CV builder", "محرر السيرة")}</Link>
          <Link href="/dashboard/jobs" className="btn-primary"><Briefcase size={15} /> {t(lang, "Find jobs", "دوّر على وظائف")}</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t(lang, "Active applications", "طلبات نشطة")} value={activeApplications.length} hint={t(lang, `${applications.length} total`, `${applications.length} إجمالي`)} icon={<ClipboardList size={18} />} />
        <StatCard label={t(lang, "Upcoming interviews", "مقابلات قادمة")} value={upcoming.length} hint={upcoming[0] ? formatDateTime(upcoming[0].scheduledAt) : t(lang, 'None scheduled', 'مفيش مقابلات متحددة')} icon={<CalendarClock size={18} />} tone="amber" />
        <StatCard label={t(lang, "Saved jobs", "الوظائف المحفوظة")} value={savedCount} hint={t(lang, "Shortlist", "قائمة مختصرة")} icon={<Bookmark size={18} />} tone="violet" />
        <StatCard label={t(lang, "Assistant runs left", "محاولات المساعد المتبقية")} value={account.aiLeft} hint={`${account.plan.aiRunsPerMonth} ${t(lang, "per month", "في الشهر")}`} icon={<Sparkles size={18} />} tone="mint" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="card-pad lg:col-span-2">
          <SectionTitle title={t(lang, "Recent applications", "آخر الطلبات")} subtitle={t(lang, "Every stage change is recorded", "كل تغيير في المرحلة بيتسجل")} action={<Link href="/dashboard/applications" className="text-sm text-brand-700 hover:underline">{t(lang, "View all", "اعرض الكل")}</Link>} />
          {applications.length === 0 ? (
            <EmptyState title={t(lang, "No applications yet", "مفيش طلبات لسه")} body={t(lang, "Find a role you like and apply with a saved CV.", "لاقي وظيفة تعجبك وقدّم عليها بسيرة محفوظة.")} action={<Link href="/dashboard/jobs" className="btn-primary btn-sm">{t(lang, "Browse jobs", "اتفرج على الوظائف")}</Link>} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>{t(lang, "Role", "الدور")}</th><th>{t(lang, "Company", "الشركة")}</th><th>{t(lang, "Stage", "المرحلة")}</th><th>{t(lang, "Updated", "آخر تحديث")}</th></tr></thead>
                <tbody>
                  {applications.map((a) => (
                    <tr key={a.id}>
                      <td className="font-medium text-slate-900"><Link href={`/dashboard/applications/${a.id}`} className="hover:underline">{a.job.title}</Link></td>
                      <td className="text-slate-600">{a.job.company.name}</td>
                      <td><Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' ? 'rose' : 'brand'}>{statusLabel(a.status, lang)}</Badge></td>
                      <td className="text-slate-500">{timeAgo(a.updatedAt, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="card-pad">
          <SectionTitle title={t(lang, "Profile strength", "قوة الملف")} subtitle={t(lang, `${progress.percent}% complete`, `${progress.percent}% مكتمل`)} />
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-500" style={{ width: `${progress.percent}%` }} />
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {progress.missing.slice(0, 5).map((item) => (
              <li key={item} className="flex items-start gap-2 text-slate-600"><Circle size={14} className="mt-0.5 text-slate-300" /> {item}</li>
            ))}
            {progress.missing.length === 0 ? (
              <li className="flex items-center gap-2 text-emerald-700"><CheckCircle2 size={15} /> {t(lang, "Profile complete - keep it updated.", "بياناتك مكتملة، خلّيها محدّثة.")}</li>
            ) : null}
          </ul>
          <Link href="/dashboard/profile" className="btn-secondary mt-4 w-full">{t(lang, "Edit profile", "تعديل البيانات")}</Link>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="card-pad">
          <SectionTitle title={t(lang, "Career assistant", "المساعد المهني")} subtitle={t(lang, "Grounded in your profile", "مبني على بياناتك")} />
          <div className="space-y-2">
            {[
              [t(lang, 'CV feedback', 'ملاحظات على السيرة'), '/dashboard/ai?tool=cv-review'],
              [t(lang, 'Skills gap', 'فجوات المهارات'), '/dashboard/ai?tool=skills-gap'],
              [t(lang, 'Interview prep', 'التحضير للمقابلة'), '/dashboard/ai?tool=interview-prep'],
            ].map(([label, href]) => (
              <Link key={label} href={href} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-brand-300 hover:bg-brand-50/40">
                <span>{label}</span><ArrowRight size={15} className="text-slate-400" />
              </Link>
            ))}
          </div>
          <Link href="/dashboard/ai" className="btn-primary mt-4 w-full"><Sparkles size={15} /> {t(lang, "Open assistant", "افتح المساعد")}</Link>
        </Card>

        <Card className="card-pad">
          <SectionTitle title={t(lang, "Skills snapshot", "ملخص المهارات")} subtitle={t(lang, `${skills.length} on your profile`, `${skills.length} في بياناتك`)} />
          {skills.length === 0 ? (
            <p className="text-sm text-slate-600">{t(lang, "Add skills and take an assessment to earn a verified certificate.", "ضيف مهارات وادخل اختبار عشان تاخد شهادة موثقة.")}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.slice(0, 10).map((s) => (
                <Badge key={s.id} tone={s.verified ? 'mint' : 'slate'}>{s.skill.name} · {s.level}/5</Badge>
              ))}
            </div>
          )}
          <Link href="/dashboard/skills" className="btn-secondary mt-4 w-full"><Target size={15} /> {t(lang, "Skills & learning", "المهارات والتعلم")}</Link>
        </Card>

        <Card className="card-pad">
          <SectionTitle title={t(lang, "Notifications", "التنبيهات")} action={<Link href="/dashboard/notifications" className="text-sm text-brand-700 hover:underline">{t(lang, "All", "الكل")}</Link>} />
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">{t(lang, "Nothing new.", "مفيش جديد.")}</p>
          ) : (
            <ul className="space-y-3">
              {notifications.map((n) => (
                <li key={n.id} className="text-sm">
                  <p className="font-medium text-slate-800">{n.title}</p>
                  <p className="text-xs text-slate-500">{timeAgo(n.createdAt, lang)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {upcoming.length ? (
        <Card className="card-pad">
          <SectionTitle title={t(lang, "Upcoming interviews", "مقابلات قادمة")} />
          <div className="space-y-2">
            {upcoming.map((i) => (
              <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{i.application.job.title}</p>
                  <p className="text-xs text-slate-500">{i.application.job.company.name} · {enumLabel(i.mode, lang)}{i.location ? ` · ${i.location}` : ''}</p>
                </div>
                <span className="text-slate-700">{formatDateTime(i.scheduledAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Recommended for you", "مقترحة لك")} subtitle={t(lang, "Published roles that match the skills on your profile", "وظائف منشورة تطابق مهاراتك")} action={<Link href="/dashboard/jobs" className="text-sm text-brand-700 hover:underline">{t(lang, "Search all", "ابحث في الكل")}</Link>} />
        {recommended.length === 0 ? (
          <p className="text-sm text-slate-500">{t(lang, "No published roles yet. Employers publish here, and the seed script adds sample roles you can explore.", "مفيش وظائف منشورة لسه. أصحاب العمل بينشروا هنا، وسكربت البداية بيضيف وظائف تجريبية تقدر تشوفها.")}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {recommended.map((job) => {
              const jobSkills = csvToList(job.skillsCsv);
              const overlap = jobSkills.filter((s) => skillNames.some((n) => n.toLowerCase() === s.toLowerCase())).length;
              return (
                <Link key={job.id} href={`/dashboard/jobs/${job.id}`} className="rounded-lg border border-slate-200 p-3 transition hover:border-brand-300 hover:bg-brand-50/30">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                    {job.isSample ? <span className="badge-amber">{t(lang, "sample", "تجريبي")}</span> : null}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{job.company.name} · {job.location}{job.remote ? t(lang, ' · remote', ' · عن بعد') : ''}</p>
                  <p className="mt-2 text-xs text-slate-600">{overlap > 0 ? t(lang, `${overlap} of ${jobSkills.length} listed skills match your profile`, `${overlap} من ${jobSkills.length} مهارة مطلوبة مطابقة لبياناتك`) : t(lang, 'New role', 'وظيفة جديدة')}</p>
                </Link>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
