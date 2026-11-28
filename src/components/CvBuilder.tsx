'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, Save, Loader2, Plus, Trash2 } from 'lucide-react';
import type { CvData } from '@/lib/cv';
import { CV_TEMPLATES } from '@/lib/cv';
import { CvPreview } from './CvPreview';

export function CvBuilder({
  initial, cvId, initialTitle, initialTemplate, initialAccent, canCreate,
}: {
  initial: CvData; cvId?: string; initialTitle: string; initialTemplate: string; initialAccent: string; canCreate: boolean;
}) {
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
      setStatus({ kind: 'ok', message: 'Saved' });
      if (!cvId && json.id) {
        router.replace(`/dashboard/cv/${json.id}`);
        router.refresh();
        return;
      }
      router.refresh();
      setTimeout(() => setStatus({ kind: 'idle' }), 2500);
    } else {
      setStatus({ kind: 'error', message: json.error ?? 'Could not save' });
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
            <label className="block sm:col-span-2"><span className="label">CV name</span>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label className="block"><span className="label">Template</span>
              <select className="select" value={template} onChange={(e) => setTemplate(e.target.value)}>
                {CV_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.description}</option>)}
              </select></label>
            <label className="block"><span className="label">Accent colour</span>
              <input type="color" className="h-10 w-full rounded-lg border border-slate-300" value={accent} onChange={(e) => setAccent(e.target.value)} /></label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button onClick={save} disabled={status.kind === 'saving'} className="btn-primary">
              {status.kind === 'saving' ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save CV
            </button>
            <button onClick={downloadPdf} className="btn-secondary"><Download size={15} /> Download PDF</button>
            {status.kind === 'ok' ? <span className="text-sm text-emerald-700">Saved</span> : null}
            {status.kind === 'error' ? <span className="text-sm text-rose-700">{status.message}</span> : null}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Download opens a print view: choose &quot;Save as PDF&quot; in the print dialog. Nothing is uploaded anywhere.
          </p>
          {!canCreate ? (
            <p className="mt-2 text-xs text-amber-700">You have reached your plan&apos;s saved-CV limit. Delete a CV or upgrade in <Link href="/dashboard/billing" className="underline">Plan &amp; billing</Link>.</p>
          ) : null}
        </div>

        <div className="card card-pad space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block"><span className="label">Full name</span><input className="input" value={data.fullName} onChange={(e) => set('fullName', e.target.value)} /></label>
            <label className="block"><span className="label">Headline</span><input className="input" value={data.headline} onChange={(e) => set('headline', e.target.value)} /></label>
            <label className="block"><span className="label">Email</span><input className="input" value={data.email} onChange={(e) => set('email', e.target.value)} /></label>
            <label className="block"><span className="label">Phone</span><input className="input" value={data.phone} onChange={(e) => set('phone', e.target.value)} /></label>
            <label className="block"><span className="label">Location</span><input className="input" value={data.location} onChange={(e) => set('location', e.target.value)} /></label>
            <label className="block"><span className="label">Links (comma separated)</span><input className="input" value={data.links.join(', ')} onChange={(e) => set('links', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} /></label>
          </div>
          <label className="block"><span className="label">Summary</span><textarea className="textarea" rows={3} value={data.summary} onChange={(e) => set('summary', e.target.value)} /></label>
          <label className="block"><span className="label">Skills (comma separated)</span><input className="input" value={data.skills.join(', ')} onChange={(e) => set('skills', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} /></label>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Experience</h3>
            <button className="btn-secondary btn-sm" onClick={() => set('experience', [...data.experience, { company: '', role: '', location: '', start: '', end: '', current: false, bullets: [''] }])}><Plus size={14} /> Add</button>
          </div>
          <div className="mt-3 space-y-3">
            {data.experience.map((exp, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="input" placeholder="Job title" value={exp.role} onChange={(e) => updateExp(i, { role: e.target.value })} />
                  <input className="input" placeholder="Company" value={exp.company} onChange={(e) => updateExp(i, { company: e.target.value })} />
                  <input className="input" placeholder="Location" value={exp.location} onChange={(e) => updateExp(i, { location: e.target.value })} />
                  <div className="flex gap-2">
                    <input className="input" placeholder="Start" value={exp.start} onChange={(e) => updateExp(i, { start: e.target.value })} />
                    <input className="input" placeholder="End" value={exp.end} disabled={exp.current} onChange={(e) => updateExp(i, { end: e.target.value })} />
                  </div>
                </div>
                <label className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={exp.current} onChange={(e) => updateExp(i, { current: e.target.checked })} /> Current role
                </label>
                <textarea className="textarea mt-2" rows={3} placeholder="One achievement per line" value={exp.bullets.join('\n')} onChange={(e) => updateExp(i, { bullets: e.target.value.split('\n') })} />
                <div className="mt-1 flex justify-end"><button className="btn-ghost btn-sm text-rose-600" onClick={() => set('experience', data.experience.filter((_, idx) => idx !== i))}><Trash2 size={13} /> Remove</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Education</h3>
            <button className="btn-secondary btn-sm" onClick={() => set('education', [...data.education, { school: '', degree: '', field: '', start: '', end: '', grade: '', details: '' }])}><Plus size={14} /> Add</button>
          </div>
          <div className="mt-3 space-y-3">
            {data.education.map((e, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="input" placeholder="Degree" value={e.degree} onChange={(ev) => updateEdu(i, { degree: ev.target.value })} />
                  <input className="input" placeholder="Field" value={e.field} onChange={(ev) => updateEdu(i, { field: ev.target.value })} />
                  <input className="input" placeholder="School" value={e.school} onChange={(ev) => updateEdu(i, { school: ev.target.value })} />
                  <input className="input" placeholder="Grade" value={e.grade} onChange={(ev) => updateEdu(i, { grade: ev.target.value })} />
                  <input className="input" placeholder="Start" value={e.start} onChange={(ev) => updateEdu(i, { start: ev.target.value })} />
                  <input className="input" placeholder="End" value={e.end} onChange={(ev) => updateEdu(i, { end: ev.target.value })} />
                </div>
                <div className="mt-1 flex justify-end"><button className="btn-ghost btn-sm text-rose-600" onClick={() => set('education', data.education.filter((_, idx) => idx !== i))}><Trash2 size={13} /> Remove</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Projects</h3>
            <button className="btn-secondary btn-sm" onClick={() => set('projects', [...data.projects, { name: '', description: '', tech: '', link: '' }])}><Plus size={14} /> Add</button>
          </div>
          <div className="mt-3 space-y-3">
            {data.projects.map((p, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="input" placeholder="Name" value={p.name} onChange={(e) => updateProject(i, { name: e.target.value })} />
                  <input className="input" placeholder="Tech" value={p.tech} onChange={(e) => updateProject(i, { tech: e.target.value })} />
                </div>
                <textarea className="textarea mt-2" rows={2} placeholder="Description" value={p.description} onChange={(e) => updateProject(i, { description: e.target.value })} />
                <input className="input mt-2" placeholder="Link" value={p.link} onChange={(e) => updateProject(i, { link: e.target.value })} />
                <div className="mt-1 flex justify-end"><button className="btn-ghost btn-sm text-rose-600" onClick={() => set('projects', data.projects.filter((_, idx) => idx !== i))}><Trash2 size={13} /> Remove</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Certificates</h3>
            <button className="btn-secondary btn-sm" onClick={() => set('certificates', [...data.certificates, { name: '', issuer: '', year: '' }])}><Plus size={14} /> Add</button>
          </div>
          <div className="mt-3 space-y-2">
            {data.certificates.map((c, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_70px_auto] gap-2">
                <input className="input" placeholder="Certificate" value={c.name} onChange={(e) => updateCert(i, { name: e.target.value })} />
                <input className="input" placeholder="Issuer" value={c.issuer} onChange={(e) => updateCert(i, { issuer: e.target.value })} />
                <input className="input" placeholder="Year" value={c.year} onChange={(e) => updateCert(i, { year: e.target.value })} />
                <button className="btn-ghost text-rose-600" onClick={() => set('certificates', data.certificates.filter((_, idx) => idx !== i))}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="label mb-0">Languages</span>
            <button className="btn-secondary btn-sm" onClick={() => set('languages', [...data.languages, { name: '', level: 'Fluent' }])}><Plus size={14} /> Add</button>
          </div>
          <div className="mt-2 space-y-2">
            {data.languages.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <input className="input" placeholder="Language" value={l.name} onChange={(e) => updateLang(i, { name: e.target.value })} />
                <input className="input" placeholder="Level" value={l.level} onChange={(e) => updateLang(i, { level: e.target.value })} />
                <button className="btn-ghost text-rose-600" onClick={() => set('languages', data.languages.filter((_, idx) => idx !== i))}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
          <label className="mt-4 block"><span className="label">Interests (comma separated)</span>
            <input className="input" value={data.interests.join(', ')} onChange={(e) => set('interests', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} /></label>
        </div>
      </div>

      <div>
        <div className="no-print mb-2 flex items-center justify-between text-xs text-slate-500">
          <span>Live preview · A4</span>
          <span>{data.fullName && (data.experience.length || data.projects.length) ? 'Looks complete' : 'Add experience or a project'}</span>
        </div>
        <div className="overflow-x-auto rounded-xl bg-slate-100 p-3">
          <CvPreview data={data} template={template} accent={accent} />
        </div>
      </div>
    </div>
  );
}
