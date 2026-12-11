'use client';

import { useState } from 'react';
import { Plus, Trash2, Save, Loader2 } from 'lucide-react';
import type { ProfileData } from '@/lib/profile';
import { useLang } from "@/lib/useLang";
import { t } from "@/lib/i18n";

type Basics = {
  name: string; headline: string; summary: string; location: string; phone: string;
  linkedinUrl: string; githubUrl: string; websiteUrl: string; portfolioUrl: string;
  openToWork: boolean; avatarColor: string;
};

const blankEdu = () => ({ school: '', degree: '', field: '', start: '', end: '', grade: '', details: '' });
const blankExp = () => ({ company: '', role: '', location: '', start: '', end: '', current: false, bullets: [''] });
const blankProject = () => ({ name: '', description: '', tech: '', link: '' });
const blankCert = () => ({ name: '', issuer: '', year: '' });
const blankLang = () => ({ name: '', level: 'Fluent' });

export function ProfileEditor({ initialBasics, initialSections }: { initialBasics: Basics; initialSections: ProfileData }) {
  const lang = useLang();
  const [basics, setBasics] = useState<Basics>(initialBasics);
  const [sections, setSections] = useState<ProfileData>(initialSections);
  const [interestDraft, setInterestDraft] = useState('');
  const [status, setStatus] = useState<{ kind: 'idle' | 'saving' | 'ok' | 'error'; message?: string }>({ kind: 'idle' });

  const setB = (key: keyof Basics, value: string | boolean) => setBasics((b) => ({ ...b, [key]: value }));

  async function save() {
    setStatus({ kind: 'saving' });
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ basics, sections }),
    });
    if (res.ok) {
      setStatus({ kind: 'ok', message: t(lang, 'Profile saved', 'البيانات اتحفظت') });
      setTimeout(() => setStatus({ kind: 'idle' }), 3000);
    } else {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setStatus({ kind: 'error', message: data.error ?? t(lang, 'Could not save', 'مش قادر أحفظ') });
    }
  }

  function updateEdu(index: number, patch: Partial<ProfileData['education'][number]>) {
    setSections((s) => ({ ...s, education: s.education.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  }
  function updateExp(index: number, patch: Partial<ProfileData['experience'][number]>) {
    setSections((s) => ({ ...s, experience: s.experience.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  }
  function updateProject(index: number, patch: Partial<ProfileData['projects'][number]>) {
    setSections((s) => ({ ...s, projects: s.projects.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  }
  function updateCert(index: number, patch: Partial<ProfileData['certificates'][number]>) {
    setSections((s) => ({ ...s, certificates: s.certificates.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  }
  function updateLang(index: number, patch: Partial<ProfileData['languages'][number]>) {
    setSections((s) => ({ ...s, languages: s.languages.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  }
  function remove(key: 'education' | 'experience' | 'projects' | 'certificates' | 'languages', index: number) {
    setSections((s) => ({ ...s, [key]: (s[key] as unknown[]).filter((_, i) => i !== index) }) as ProfileData);
  }

  return (
    <div className="space-y-5">
      <section className="card card-pad">
        <h2 className="text-base font-semibold text-slate-900">{t(lang, "Basics", "الأساسيات")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">{t(lang, "Full name", "الاسم بالكامل")}</span>
            <input className="input" value={basics.name} onChange={(e) => setB('name', e.target.value)} /></label>
          <label className="block"><span className="label">{t(lang, "Headline", "العنوان المختصر")}</span>
            <input className="input" placeholder={t(lang, "Frontend developer · React & TypeScript", "مطور واجهات · React و TypeScript")} value={basics.headline} onChange={(e) => setB('headline', e.target.value)} /></label>
          <label className="block"><span className="label">{t(lang, "Location", "المكان")}</span>
            <input className="input" placeholder="Alexandria, Egypt" value={basics.location} onChange={(e) => setB('location', e.target.value)} /></label>
          <label className="block"><span className="label">{t(lang, "Phone", "الموبايل")}</span>
            <input className="input" placeholder="+20 ..." value={basics.phone} onChange={(e) => setB('phone', e.target.value)} /></label>
        </div>
        <label className="mt-4 block"><span className="label">{t(lang, "Professional summary", "الملخص المهني")}</span>
          <textarea className="textarea" rows={4} placeholder={t(lang, "Two or three sentences about what you do and what you are looking for.", "جملتين تلاتة عن شغلك واللي بتدور عليه.")} value={basics.summary} onChange={(e) => setB('summary', e.target.value)} /></label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">LinkedIn</span>
            <input className="input" placeholder="https://linkedin.com/in/..." value={basics.linkedinUrl} onChange={(e) => setB('linkedinUrl', e.target.value)} /></label>
          <label className="block"><span className="label">GitHub</span>
            <input className="input" placeholder="https://github.com/..." value={basics.githubUrl} onChange={(e) => setB('githubUrl', e.target.value)} /></label>
          <label className="block"><span className="label">{t(lang, "Portfolio", "أعمالي")}</span>
            <input className="input" placeholder="https://..." value={basics.portfolioUrl} onChange={(e) => setB('portfolioUrl', e.target.value)} /></label>
          <label className="block"><span className="label">{t(lang, "Website", "الموقع")}</span>
            <input className="input" placeholder="https://..." value={basics.websiteUrl} onChange={(e) => setB('websiteUrl', e.target.value)} /></label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={basics.openToWork} onChange={(e) => setB('openToWork', e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
            {t(lang, "Open to work", "متاح للعمل")}
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            Avatar colour
            <input type="color" value={basics.avatarColor} onChange={(e) => setB('avatarColor', e.target.value)} className="h-8 w-10 rounded border border-slate-300" />
          </label>
        </div>
      </section>

      <section className="card card-pad">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">{t(lang, "Education", "التعليم")}</h2>
          <button type="button" className="btn-secondary btn-sm" onClick={() => setSections((s) => ({ ...s, education: [...s.education, blankEdu()] }))}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
        </div>
        {sections.education.length === 0 ? <p className="mt-3 text-sm text-slate-500">{t(lang, "No education added yet.", "مفيش تعليم مضاف لسه.")}</p> : null}
        <div className="mt-4 space-y-4">
          {sections.education.map((edu, i) => (
            <div key={i} className="rounded-lg border border-slate-200 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input className="input" placeholder={t(lang, "School / university", "المدرسة / الجامعة")} value={edu.school} onChange={(e) => updateEdu(i, { school: e.target.value })} />
                <input className="input" placeholder={t(lang, "Degree (BSc, High school...)", "المؤهل (بكالوريوس، ثانوية...)")} value={edu.degree} onChange={(e) => updateEdu(i, { degree: e.target.value })} />
                <input className="input" placeholder={t(lang, "Field of study", "مجال الدراسة")} value={edu.field} onChange={(e) => updateEdu(i, { field: e.target.value })} />
                <input className="input" placeholder={t(lang, "Grade / GPA", "الدرجة / المعدل")} value={edu.grade} onChange={(e) => updateEdu(i, { grade: e.target.value })} />
                <input className="input" placeholder="Start (2022)" value={edu.start} onChange={(e) => updateEdu(i, { start: e.target.value })} />
                <input className="input" placeholder="End (2026)" value={edu.end} onChange={(e) => updateEdu(i, { end: e.target.value })} />
              </div>
              <div className="mt-2 flex justify-end">
                <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => remove('education', i)}><Trash2 size={14} /> {t(lang, "Remove", "إزالة")}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card card-pad">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">{t(lang, "Experience", "الخبرة")}</h2>
          <button type="button" className="btn-secondary btn-sm" onClick={() => setSections((s) => ({ ...s, experience: [...s.experience, blankExp()] }))}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
        </div>
        {sections.experience.length === 0 ? <p className="mt-3 text-sm text-slate-500">{t(lang, "No experience yet - projects count too.", "مفيش خبرة لسه، والمشاريع بتتحسب كمان.")}</p> : null}
        <div className="mt-4 space-y-4">
          {sections.experience.map((exp, i) => (
            <div key={i} className="rounded-lg border border-slate-200 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input className="input" placeholder={t(lang, "Job title", "المسمى الوظيفي")} value={exp.role} onChange={(e) => updateExp(i, { role: e.target.value })} />
                <input className="input" placeholder={t(lang, "Company", "الشركة")} value={exp.company} onChange={(e) => updateExp(i, { company: e.target.value })} />
                <input className="input" placeholder={t(lang, "Location", "المكان")} value={exp.location} onChange={(e) => updateExp(i, { location: e.target.value })} />
                <div className="flex gap-2">
                  <input className="input" placeholder={t(lang, "Start", "البداية")} value={exp.start} onChange={(e) => updateExp(i, { start: e.target.value })} />
                  <input className="input" placeholder={t(lang, "End", "النهاية")} value={exp.end} disabled={exp.current} onChange={(e) => updateExp(i, { end: e.target.value })} />
                </div>
              </div>
              <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" checked={exp.current} onChange={(e) => updateExp(i, { current: e.target.checked })} className="h-3.5 w-3.5" /> {t(lang, "I currently work here", "بشتغل هنا حاليًا")}
              </label>
              <p className="label mt-3">{t(lang, "Highlights (one per line)", "أهم النقاط (سطر لكل نقطة)")}</p>
              <textarea
                className="textarea" rows={3}
                placeholder={t(lang, "Built X that did Y, measured by Z", "عملت X حقق Y، وقياسه Z")}
                value={exp.bullets.join('\n')}
                onChange={(e) => updateExp(i, { bullets: e.target.value.split('\n') })}
              />
              <div className="mt-2 flex justify-end">
                <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => remove('experience', i)}><Trash2 size={14} /> {t(lang, "Remove", "إزالة")}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card card-pad">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">{t(lang, "Projects", "المشاريع")}</h2>
          <button type="button" className="btn-secondary btn-sm" onClick={() => setSections((s) => ({ ...s, projects: [...s.projects, blankProject()] }))}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
        </div>
        <div className="mt-4 space-y-4">
          {sections.projects.map((p, i) => (
            <div key={i} className="rounded-lg border border-slate-200 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input className="input" placeholder={t(lang, "Project name", "اسم المشروع")} value={p.name} onChange={(e) => updateProject(i, { name: e.target.value })} />
                <input className="input" placeholder={t(lang, "Tech used", "التقنيات المستخدمة")} value={p.tech} onChange={(e) => updateProject(i, { tech: e.target.value })} />
              </div>
              <textarea className="textarea mt-2" rows={2} placeholder={t(lang, "What it does and what you built", "بيعمل إيه وإنت بنيت إيه")} value={p.description} onChange={(e) => updateProject(i, { description: e.target.value })} />
              <input className="input mt-2" placeholder={t(lang, "Link (optional)", "رابط (اختياري)")} value={p.link} onChange={(e) => updateProject(i, { link: e.target.value })} />
              <div className="mt-2 flex justify-end">
                <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => remove('projects', i)}><Trash2 size={14} /> {t(lang, "Remove", "إزالة")}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card card-pad">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">{t(lang, "Certificates", "الشهادات")}</h2>
            <button type="button" className="btn-secondary btn-sm" onClick={() => setSections((s) => ({ ...s, certificates: [...s.certificates, blankCert()] }))}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
          </div>
          <div className="mt-3 space-y-3">
            {sections.certificates.map((c, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_70px_auto] gap-2">
                <input className="input" placeholder={t(lang, "Certificate", "الشهادة")} value={c.name} onChange={(e) => updateCert(i, { name: e.target.value })} />
                <input className="input" placeholder={t(lang, "Issuer", "الجهة المانحة")} value={c.issuer} onChange={(e) => updateCert(i, { issuer: e.target.value })} />
                <input className="input" placeholder={t(lang, "Year", "السنة")} value={c.year} onChange={(e) => updateCert(i, { year: e.target.value })} />
                <button type="button" className="btn-ghost text-rose-600" onClick={() => remove('certificates', i)} aria-label={t(lang, "Remove", "إزالة")}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="card card-pad">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">{t(lang, "Languages", "اللغات")}</h2>
            <button type="button" className="btn-secondary btn-sm" onClick={() => setSections((s) => ({ ...s, languages: [...s.languages, blankLang()] }))}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
          </div>
          <div className="mt-3 space-y-3">
            {sections.languages.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <input className="input" placeholder={t(lang, "Language", "اللغة")} value={l.name} onChange={(e) => updateLang(i, { name: e.target.value })} />
                <select className="select" value={l.level} onChange={(e) => updateLang(i, { level: e.target.value })}>
                  {['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic'].map((lv) => <option key={lv}>{lv}</option>)}
                </select>
                <button type="button" className="btn-ghost text-rose-600" onClick={() => remove('languages', i)} aria-label={t(lang, "Remove", "إزالة")}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          <p className="label mt-5">{t(lang, "Interests", "الاهتمامات")}</p>
          <div className="flex flex-wrap gap-2">
            {sections.interests.map((interest, i) => (
              <span key={`${interest}-${i}`} className="badge-slate">
                {interest}
                <button type="button" onClick={() => setSections((s) => ({ ...s, interests: s.interests.filter((_, idx) => idx !== i) }))} className="ml-1 text-slate-500">×</button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input className="input" placeholder={t(lang, "Add an interest", "أضف اهتمام")} value={interestDraft} onChange={(e) => setInterestDraft(e.target.value)} />
            <button type="button" className="btn-secondary btn-sm" onClick={() => {
              const value = interestDraft.trim();
              if (value) setSections((s) => ({ ...s, interests: [...s.interests, value].slice(0, 12) }));
              setInterestDraft('');
            }}>{t(lang, "Add", "إضافة")}</button>
          </div>
        </section>
      </div>

      <div className="sticky bottom-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
        <p className="text-xs text-slate-500">
          {status.kind === 'ok' ? <span className="text-emerald-700">{status.message}</span> : null}
          {status.kind === 'error' ? <span className="text-rose-700">{status.message}</span> : null}
          {status.kind === 'idle' ? 'Saved to your profile and reused by the CV builder and the assistant.' : null}
        </p>
        <button type="button" onClick={save} disabled={status.kind === 'saving'} className="btn-primary">
          {status.kind === 'saving' ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save profile
        </button>
      </div>
    </div>
  );
}
