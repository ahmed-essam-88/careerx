import Link from 'next/link';
import { GraduationCap, Award, ExternalLink, Trash2, Plus } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { csvToList, formatDate , enumLabel} from '@/lib/utils';
import { addProjectAction, addSkillAction, removeProjectAction, removeSkillAction } from '@/app/actions/skills';
import { Alert, Badge, Card, EmptyState, SectionTitle } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Skills & learning' };

export default async function SkillsPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string; skill?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();

  const [catalog, mine, assessments, attempts, certificates, projects, resources] = await Promise.all([
    prisma.skill.findMany({ orderBy: { name: 'asc' } }),
    prisma.userSkill.findMany({ where: { userId: user.id }, include: { skill: true }, orderBy: { level: 'desc' } }),
    prisma.assessment.findMany({ include: { skill: true } }),
    prisma.assessmentAttempt.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.certificate.findMany({ where: { userId: user.id }, orderBy: { issuedAt: 'desc' } }),
    prisma.portfolioProject.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } }),
    prisma.learningResource.findMany({ where: { free: true }, orderBy: [{ skillSlug: 'asc' }, { level: 'asc' }], take: 60 }),
  ]);

  const mySkillIds = new Set(mine.map((s) => s.skillId));
  const available = catalog.filter((s) => !mySkillIds.has(s.id));
  const focusSlug = params.skill ?? mine[0]?.skill.slug;
  const shownResources = focusSlug ? resources.filter((r) => r.skillSlug === focusSlug) : resources.slice(0, 12);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Skills & learning", "المهارات والتعلم")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Prove skills with assessments, close gaps with free resources, and build a portfolio.", "أثبت مهاراتك بالاختبارات، وكمّل النواقص بمصادر مجانية، وابني ملف أعمال.")}</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="card-pad">
          <SectionTitle title={t(lang, "My skills", "مهاراتي")} subtitle={t(lang, `${mine.length} saved`, `${mine.length} محفوظة`)} />
          {mine.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No skills yet - add a few below.", "مفيش مهارات لسه، ضيف كام واحدة تحت.")}</p> : null}
          <div className="space-y-2">
            {mine.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <div>
                  <p className="text-sm font-medium text-slate-800">{s.skill.name} {s.verified ? <Badge tone="mint">{t(lang, "verified", "موثق")}</Badge> : null}</p>
                  <p className="text-xs text-slate-500">{s.skill.category} · {t(lang, 'level', 'مستوى')} {s.level}/5 · {enumLabel(s.source, lang)}</p>
                </div>
                <form action={removeSkillAction}>
                  <input type="hidden" name="skillId" value={s.skillId} />
                  <button className="btn-ghost btn-sm text-rose-600" aria-label={t(lang, "Remove", "إزالة")}><Trash2 size={13} /></button>
                </form>
              </div>
            ))}
          </div>
          <form action={addSkillAction} className="mt-4 flex flex-wrap items-end gap-2">
            <label className="min-w-[180px] flex-1"><span className="label">{t(lang, "Add a skill", "أضف مهارة")}</span>
              <select name="skillId" className="select" required>
                <option value="">{t(lang, "Choose…", "اختار…")}</option>
                {available.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.category}</option>)}
              </select></label>
            <label className="w-24"><span className="label">{t(lang, "Level", "المستوى")}</span>
              <select name="level" className="select" defaultValue="2">
                {[1, 2, 3, 4, 5].map((l) => <option key={l} value={l}>{l}</option>)}
              </select></label>
            <button className="btn-primary"><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
          </form>
        </Card>

        <Card className="card-pad">
          <SectionTitle title={t(lang, "Assessments", "الاختبارات")} subtitle={t(lang, "Pass at 70% or above to earn a verified certificate", "عدّي بـ 70% أو أكتر عشان تاخد شهادة موثقة")} />
          <div className="space-y-2">
            {assessments.map((a) => {
              const last = attempts.find((x) => x.assessmentId === a.id);
              return (
                <div key={a.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{a.title}</p>
                    <p className="text-xs text-slate-500">{a.skill.name} · {t(lang, 'pass', 'النجاح')} {a.passScore}%{last ? ` · ${t(lang, 'last score', 'آخر درجة')} ${last.score}%` : ''}</p>
                  </div>
                  <Link href={`/dashboard/skills/assessment/${a.id}`} className="btn-secondary btn-sm">{t(lang, "Take", "ادخل")}</Link>
                </div>
              );
            })}
          </div>
          {attempts.length ? (
            <p className="mt-3 text-xs text-slate-500">{t(lang, 'Last attempt:', 'آخر محاولة:')} {formatDate(attempts[0].createdAt)} · {attempts[0].score}%</p>
          ) : null}
        </Card>
      </div>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Learning resources", "مصادر التعلم")} subtitle={t(lang, "Free, real resources - no affiliate links", "مصادر حقيقية مجانية، بدون روابط إحالة")} action={mine.length ? (
          <form className="flex items-end gap-2">
            <select name="skill" defaultValue={focusSlug ?? ''} className="select w-48">
              <option value="">{t(lang, "All skills", "كل المهارات")}</option>
              {mine.map((s) => <option key={s.id} value={s.skill.slug}>{s.skill.name}</option>)}
            </select>
            <button className="btn-secondary btn-sm">{t(lang, "Filter", "فلتر")}</button>
          </form>
        ) : undefined} />
        {shownResources.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No resources for this skill yet.", "مفيش مصادر للمهارة دي لسه.")}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shownResources.map((r) => (
            <a key={r.id} href={r.url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-200 p-3 transition hover:border-brand-300 hover:bg-brand-50/30">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-slate-900">{r.title}</p>
                <ExternalLink size={13} className="mt-0.5 text-slate-400" />
              </div>
              <p className="mt-0.5 text-xs text-slate-500">{r.provider} · {enumLabel(r.format, lang)} · {enumLabel(r.level, lang)}</p>
              {r.description ? <p className="mt-1.5 text-xs text-slate-600">{r.description}</p> : null}
            </a>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="card-pad">
          <SectionTitle title={t(lang, "Certificates", "الشهادات")} subtitle={t(lang, "Public verification link included", "معاه رابط تحقق عام")} />
          {certificates.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "Pass an assessment to earn your first certificate.", "عدّي اختبار عشان تاخد أول شهادة.")}</p> : null}
          <div className="space-y-2">
            {certificates.map((c) => (
              <div key={c.id} className="rounded-lg border border-slate-200 px-3 py-2">
                <p className="flex items-center gap-2 text-sm font-medium text-slate-800"><Award size={14} className="text-amber-500" /> {c.title}</p>
                <p className="text-xs text-slate-500">{c.issuer} · {formatDate(c.issuedAt)}{c.score ? ` · ${c.score}%` : ''}</p>
                <Link href={`/verify/${c.code}`} className="text-xs text-brand-700 hover:underline">{t(lang, 'Verify:', 'التحقق:')} {c.code}</Link>
              </div>
            ))}
          </div>
        </Card>

        <Card className="card-pad">
          <SectionTitle title={t(lang, "Portfolio", "أعمالي")} subtitle={t(lang, `${projects.length} projects`, `${projects.length} مشروع`)} />
          <div className="space-y-2">
            {projects.map((p) => (
              <div key={p.id} className="rounded-lg border border-slate-200 px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{p.title}</p>
                    <p className="text-xs text-slate-600">{p.description}</p>
                    {p.skillsCsv ? <p className="mt-1 text-xs text-slate-500">{csvToList(p.skillsCsv).join(' · ')}</p> : null}
                    <div className="mt-1 flex gap-3 text-xs">
                      {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">{t(lang, "Live", "منشور")}</a> : null}
                      {p.repoUrl ? <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">{t(lang, "Code", "الكود")}</a> : null}
                    </div>
                  </div>
                  <form action={removeProjectAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn-ghost btn-sm text-rose-600"><Trash2 size={13} /></button>
                  </form>
                </div>
              </div>
            ))}
          </div>
          <form action={addProjectAction} className="mt-4 space-y-2">
            <input name="title" className="input" placeholder={t(lang, "Project title", "عنوان المشروع")} required />
            <textarea name="description" className="textarea" rows={2} placeholder={t(lang, "What you built and the result", "اللي بنيته والنتيجة")} required />
            <div className="grid gap-2 sm:grid-cols-2">
              <input name="url" className="input" placeholder={t(lang, "Live link", "الرابط المباشر")} />
              <input name="repoUrl" className="input" placeholder={t(lang, "Code link", "رابط الكود")} />
            </div>
            <input name="skills" className="input" placeholder={t(lang, "Skills used (comma separated)", "المهارات المستخدمة (مفصولة بفاصلة)")} />
            <button className="btn-secondary w-full"><Plus size={14} /> {t(lang, "Add project", "أضف مشروع")}</button>
          </form>
        </Card>
      </div>
    </div>
  );
}
