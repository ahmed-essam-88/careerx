'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, Save, Loader2, Plus, Trash2 } from 'lucide-react';
import type { CvData } from '@/lib/cv';
import { CV_TEMPLATES } from '@/lib/cv';
import { CvPreview } from './CvPreview';
import { useLang } from "@/lib/useLang";
import { t } from "@/lib/i18n";

export function CvBuilder({
  initial, cvId, initialTitle, initialTemplate, initialAccent, canCreate,
}: {
  initial: CvData; cvId?: string; initialTitle: string; initialTemplate: string; initialAccent: string; canCreate: boolean;
}) {
  const lang = useLang();
  const router = useRouter();
  const [data, setData] = useState<CvData>(initial);
  const [title, setTitle] = useState(initialTitle);
  const [template, setTemplate] = useState(initialTemplate);
  const [accent, setAccent] = useState(initialAccent);
  const [status, setStatus] = useState<{ kind: 'idle' | 'saving' | 'ok' | 'error'; message?: string }>({ kind: 'idle' });

  const set = <K extends keyof CvData>(key: K, value: CvData[K]) => setData((d) => ({ ...d, [key]: value }));

  const updateExp = (index: number, patch: Partial<CvData['experience'][number]>) =>
    setData((d) => ({ ...d, experience: d.experience.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  const updateEdu = (index: number, patch: Partial<CvData['education'][number]>) =>
    setData((d) => ({ ...d, education: d.education.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  const updateProject = (index: number, patch: Partial<CvData['projects'][number]>) =>
    setData((d) => ({ ...d, projects: d.projects.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  const updateCert = (index: number, patch: Partial<CvData['certificates'][number]>) =>
    setData((d) => ({ ...d, certificates: d.certificates.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  const updateLang = (index: number, patch: Partial<CvData['languages'][number]>) =>
    setData((d) => ({ ...d, languages: d.languages.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));

  async function save() {
    setStatus({ kind: 'saving' });
    const res = await fetch('/api/cv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cvId, title, template, accent, data }),
    });
    const json = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
    if (res.ok) {
      setStatus({ kind: 'ok', message: t(lang, 'Saved', 'اتحفظ') });
      if (!cvId && json.id) {
        router.replace(`/dashboard/cv/${json.id}`);
        router.refresh();
        return;
      }
      router.refresh();
      setTimeout(() => setStatus({ kind: 'idle' }), 2500);
    } else {
      setStatus({ kind: 'error', message: json.error ?? t(lang, 'Could not save', 'مش قادر أحفظ') });
    }
  }

  function downloadPdf() {
    const target = cvId ? `/dashboard/cv/${cvId}/print` : '/dashboard/cv/preview';
    window.open(target, '_blank');
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="no-print space-y-4">
        <div className="card card-pad">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2"><span className="label">{t(lang, "CV name", "اسم السيرة")}</span>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label className="block"><span className="label">{t(lang, "Template", "القالب")}</span>
              <select className="select" value={template} onChange={(e) => setTemplate(e.target.value)}>
                {CV_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.description}</option>)}
              </select></label>
            <label className="block"><span className="label">{t(lang, "Accent colour", "لون التمييز")}</span>
              <input type="color" className="h-10 w-full rounded-lg border border-slate-300" value={accent} onChange={(e) => setAccent(e.target.value)} /></label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button onClick={save} disabled={status.kind === 'saving'} className="btn-primary">
              {status.kind === 'saving' ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save CV
            </button>
            <button onClick={downloadPdf} className="btn-secondary"><Download size={15} /> {t(lang, "Download PDF", "نزّل PDF")}</button>
            {status.kind === 'ok' ? <span className="text-sm text-emerald-700">{t(lang, "Saved", "محفوظ")}</span> : null}
            {status.kind === 'error' ? <span className="text-sm text-rose-700">{status.message}</span> : null}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {t(lang, "Download opens a print view: choose &quot;Save as PDF&quot; in the print dialog. Nothing is uploaded anywhere.", "التنزيل بيفتح صفحة طباعة: اختار «حفظ كـ PDF» في نافذة الطباعة. مفيش أي حاجة بتترفع لأي مكان.")}
          </p>
          {!canCreate ? (
            <p className="mt-2 text-xs text-amber-700">You have reached your plan&apos;s saved-CV limit. Delete a CV or upgrade in <Link href="/dashboard/billing" className="underline">{t(lang, "Plan &amp; billing", "الخطة والفوترة")}</Link>.</p>
          ) : null}
        </div>

        <div className="card card-pad space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className="label">{t(lang, "Full name", "الاسم بالكامل")}</span><input className="input" value={data.fullName} onChange={(e) => set('fullName', e.target.value)} /></label>
            <label className="block"><span className="label">{t(lang, "Headline", "العنوان المختصر")}</span><input className="input" value={data.headline} onChange={(e) => set('headline', e.target.value)} /></label>
            <label className="block"><span className="label">{t(lang, "Email", "الإيميل")}</span><input className="input" value={data.email} onChange={(e) => set('email', e.target.value)} /></label>
            <label className="block"><span className="label">{t(lang, "Phone", "الموبايل")}</span><input className="input" value={data.phone} onChange={(e) => set('phone', e.target.value)} /></label>
            <label className="block"><span className="label">{t(lang, "Location", "المكان")}</span><input className="input" value={data.location} onChange={(e) => set('location', e.target.value)} /></label>
            <label className="block"><span className="label">{t(lang, "Links (comma separated)", "روابط (مفصولة بفاصلة)")}</span><input className="input" value={data.links.join(', ')} onChange={(e) => set('links', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} /></label>
          </div>
          <label className="block"><span className="label">{t(lang, "Summary", "الملخص")}</span><textarea className="textarea" rows={3} value={data.summary} onChange={(e) => set('summary', e.target.value)} /></label>
          <label className="block"><span className="label">{t(lang, "Skills (comma separated)", "المهارات (مفصولة بفاصلة)")}</span><input className="input" value={data.skills.join(', ')} onChange={(e) => set('skills', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} /></label>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">{t(lang, "Experience", "الخبرة")}</h3>
            <button className="btn-secondary btn-sm" onClick={() => set('experience', [...data.experience, { company: '', role: '', location: '', start: '', end: '', current: false, bullets: [''] }])}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
          </div>
          <div className="mt-3 space-y-3">
            {data.experience.map((exp, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="input" placeholder={t(lang, "Job title", "المسمى الوظيفي")} value={exp.role} onChange={(e) => updateExp(i, { role: e.target.value })} />
                  <input className="input" placeholder={t(lang, "Company", "الشركة")} value={exp.company} onChange={(e) => updateExp(i, { company: e.target.value })} />
                  <input className="input" placeholder={t(lang, "Location", "المكان")} value={exp.location} onChange={(e) => updateExp(i, { location: e.target.value })} />
                  <div className="flex gap-2">
                    <input className="input" placeholder={t(lang, "Start", "البداية")} value={exp.start} onChange={(e) => updateExp(i, { start: e.target.value })} />
                    <input className="input" placeholder={t(lang, "End", "النهاية")} value={exp.end} disabled={exp.current} onChange={(e) => updateExp(i, { end: e.target.value })} />
                  </div>
                </div>
                <label className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={exp.current} onChange={(e) => updateExp(i, { current: e.target.checked })} /> {t(lang, "Current role", "الوظيفة الحالية")}
                </label>
                <textarea className="textarea mt-2" rows={3} placeholder={t(lang, "One achievement per line", "إنجاز في كل سطر")} value={exp.bullets.join('\n')} onChange={(e) => updateExp(i, { bullets: e.target.value.split('\n') })} />
                <div className="mt-1 flex justify-end"><button className="btn-ghost btn-sm text-rose-600" onClick={() => set('experience', data.experience.filter((_, idx) => idx !== i))}><Trash2 size={13} /> {t(lang, "Remove", "إزالة")}</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">{t(lang, "Education", "التعليم")}</h3>
            <button className="btn-secondary btn-sm" onClick={() => set('education', [...data.education, { school: '', degree: '', field: '', start: '', end: '', grade: '', details: '' }])}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
          </div>
          <div className="mt-3 space-y-3">
            {data.education.map((e, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="input" placeholder={t(lang, "Degree", "المؤهل")} value={e.degree} onChange={(ev) => updateEdu(i, { degree: ev.target.value })} />
                  <input className="input" placeholder={t(lang, "Field", "المجال")} value={e.field} onChange={(ev) => updateEdu(i, { field: ev.target.value })} />
                  <input className="input" placeholder={t(lang, "School", "المدرسة")} value={e.school} onChange={(ev) => updateEdu(i, { school: ev.target.value })} />
                  <input className="input" placeholder={t(lang, "Grade", "الدرجة")} value={e.grade} onChange={(ev) => updateEdu(i, { grade: ev.target.value })} />
                  <input className="input" placeholder={t(lang, "Start", "البداية")} value={e.start} onChange={(ev) => updateEdu(i, { start: ev.target.value })} />
                  <input className="input" placeholder={t(lang, "End", "النهاية")} value={e.end} onChange={(ev) => updateEdu(i, { end: ev.target.value })} />
                </div>
                <div className="mt-1 flex justify-end"><button className="btn-ghost btn-sm text-rose-600" onClick={() => set('education', data.education.filter((_, idx) => idx !== i))}><Trash2 size={13} /> {t(lang, "Remove", "إزالة")}</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">{t(lang, "Projects", "المشاريع")}</h3>
            <button className="btn-secondary btn-sm" onClick={() => set('projects', [...data.projects, { name: '', description: '', tech: '', link: '' }])}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
          </div>
          <div className="mt-3 space-y-3">
            {data.projects.map((p, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="input" placeholder={t(lang, "Name", "الاسم")} value={p.name} onChange={(e) => updateProject(i, { name: e.target.value })} />
                  <input className="input" placeholder={t(lang, "Tech", "التقنيات")} value={p.tech} onChange={(e) => updateProject(i, { tech: e.target.value })} />
                </div>
                <textarea className="textarea mt-2" rows={2} placeholder={t(lang, "Description", "الوصف")} value={p.description} onChange={(e) => updateProject(i, { description: e.target.value })} />
                <input className="input mt-2" placeholder={t(lang, "Link", "رابط")} value={p.link} onChange={(e) => updateProject(i, { link: e.target.value })} />
                <div className="mt-1 flex justify-end"><button className="btn-ghost btn-sm text-rose-600" onClick={() => set('projects', data.projects.filter((_, idx) => idx !== i))}><Trash2 size={13} /> {t(lang, "Remove", "إزالة")}</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">{t(lang, "Certificates", "الشهادات")}</h3>
            <button className="btn-secondary btn-sm" onClick={() => set('certificates', [...data.certificates, { name: '', issuer: '', year: '' }])}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
          </div>
          <div className="mt-3 space-y-2">
            {data.certificates.map((c, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_70px_auto] gap-2">
                <input className="input" placeholder={t(lang, "Certificate", "الشهادة")} value={c.name} onChange={(e) => updateCert(i, { name: e.target.value })} />
                <input className="input" placeholder={t(lang, "Issuer", "الجهة المانحة")} value={c.issuer} onChange={(e) => updateCert(i, { issuer: e.target.value })} />
                <input className="input" placeholder={t(lang, "Year", "السنة")} value={c.year} onChange={(e) => updateCert(i, { year: e.target.value })} />
                <button className="btn-ghost text-rose-600" onClick={() => set('certificates', data.certificates.filter((_, idx) => idx !== i))}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="label mb-0">{t(lang, "Languages", "اللغات")}</span>
            <button className="btn-secondary btn-sm" onClick={() => set('languages', [...data.languages, { name: '', level: 'Fluent' }])}><Plus size={14} /> {t(lang, "Add", "إضافة")}</button>
          </div>
          <div className="mt-2 space-y-2">
            {data.languages.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <input className="input" placeholder={t(lang, "Language", "اللغة")} value={l.name} onChange={(e) => updateLang(i, { name: e.target.value })} />
                <input className="input" placeholder={t(lang, "Level", "المستوى")} value={l.level} onChange={(e) => updateLang(i, { level: e.target.value })} />
                <button className="btn-ghost text-rose-600" onClick={() => set('languages', data.languages.filter((_, idx) => idx !== i))}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
          <label className="mt-4 block"><span className="label">{t(lang, "Interests (comma separated)", "الاهتمامات (مفصولة بفاصلة)")}</span>
            <input className="input" value={data.interests.join(', ')} onChange={(e) => set('interests', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} /></label>
        </div>
      </div>

      <div>
        <div className="no-print mb-2 flex items-center justify-between text-xs text-slate-500">
          <span>{t(lang, "Live preview · A4", "معاينة فورية · A4")}</span>
          <span>{data.fullName && (data.experience.length || data.projects.length) ? t(lang, 'Looks complete', 'شكلها كاملة') : t(lang, 'Add experience or a project', 'ضيف خبرة أو مشروع')}</span>
        </div>
        <div className="overflow-x-auto rounded-xl bg-slate-100 p-3">
          <CvPreview data={data} template={template} accent={accent} />
        </div>
      </div>
    </div>
  );
}
