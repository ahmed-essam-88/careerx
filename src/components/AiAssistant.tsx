'use client';

import { useState } from 'react';
import { Sparkles, Loader2, Copy, Check, AlertTriangle } from 'lucide-react';
import { AI_TOOLS, type AiTool } from '@/lib/ai-prompts';
import { TOOL_TEXT_AR } from '@/lib/ai-tool-text';
import { Markdown } from './Markdown';
import { useLang } from "@/lib/useLang";
import { t } from "@/lib/i18n";

type Status = { available: boolean; provider: string; model: string; models: string[]; message: string };

export function AiAssistant({
  status, remaining, initialTool, initialJob, initialRole, profileReady,
}: { status: Status; remaining: number; initialTool: AiTool; initialJob?: string; initialRole?: string; profileReady: boolean }) {
  const lang = useLang();
  const [tool, setTool] = useState<AiTool>(initialTool);
  const [targetRole, setTargetRole] = useState(initialRole ?? '');
  const [jobData, setJobData] = useState(initialJob ?? '');
  const [extra, setExtra] = useState('');
  const [weeks, setWeeks] = useState('8');
  const [hours, setHours] = useState('6');
  const [output, setOutput] = useState('');
  const [meta, setMeta] = useState<{ model: string; provider: string } | null>(null);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [left, setLeft] = useState(remaining);

  const active = AI_TOOLS.find((t) => t.id === tool)!;
  const needsJob = tool === 'jd-analysis' || tool === 'cover-letter';

  async function run() {
    setRunning(true);
    setError('');
    setOutput('');
    setCopied(false);
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool, targetRole, jobData, extra, weeks, hoursPerWeek: hours }),
    });
    const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string; model?: string; provider?: string; remaining?: number };
    if (res.ok && data.text) {
      setOutput(data.text);
      setMeta({ model: data.model ?? status.model, provider: data.provider ?? status.provider });
      if (typeof data.remaining === 'number') setLeft(data.remaining);
    } else {
      setError(data.error ?? 'The assistant request failed.');
    }
    setRunning(false);
  }

  async function copy() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="space-y-4">
        <div className="card card-pad">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t(lang, "Tool", "الأداة")}</p>
          <div className="mt-2 space-y-1">
            {AI_TOOLS.map((item) => (
              <button
                key={item.id}
                onClick={() => { setTool(item.id); setOutput(''); setError(''); }}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${tool === item.id ? 'bg-brand-50 text-brand-800 ring-1 ring-brand-200' : 'text-slate-700 hover:bg-slate-50'}`}
              >
                <span className="font-medium">{t(lang, item.title, TOOL_TEXT_AR[item.id]?.title ?? item.title)}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{t(lang, item.description, TOOL_TEXT_AR[item.id]?.description ?? item.description)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t(lang, "Model", "الموديل")}</p>
          <p className="mt-1 text-sm text-slate-800">{status.model}</p>
          <p className="text-xs text-slate-500">{status.provider} · {left} {t(lang, "runs left", "محاولة متبقية")}</p>
          <div className={`mt-3 rounded-lg px-3 py-2 text-xs ${status.available ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>
            {status.available ? t(lang, 'Model connected.', 'الموديل متصل.') : status.message}
          </div>
          {!profileReady ? <p className="mt-3 text-xs text-slate-500">{t(lang, "Your profile is thin. Add education, projects and skills for better answers.", "بياناتك قليلة. ضيف تعليم ومشاريع ومهارات عشان إجابات أحسن.")}</p> : null}
        </div>
      </div>

      <div className="space-y-4">
        <div className="card card-pad">
          <h2 className="text-base font-semibold text-slate-900">{t(lang, active.title, TOOL_TEXT_AR[active.id]?.title ?? active.title)}</h2>
          <p className="mt-0.5 text-sm text-slate-600">{t(lang, active.description, TOOL_TEXT_AR[active.id]?.description ?? active.description)}</p>

          <div className="mt-4 grid gap-3">
            <label className="block">
              <span className="label">{t(lang, "Target role", "الوظيفة المستهدفة")}</span>
              <input className="input" placeholder={t(lang, "Junior frontend developer", "مطور واجهات مبتدئ")} value={targetRole} onChange={(e) => setTargetRole(e.target.value)} />
            </label>
            {needsJob ? (
              <label className="block">
                <span className="label">{t(lang, "Job description", "وصف الوظيفة")}</span>
                <textarea className="textarea" rows={6} placeholder={t(lang, "Paste the job posting here", "الصق إعلان الوظيفة هنا")} value={jobData} onChange={(e) => setJobData(e.target.value)} />
              </label>
            ) : null}
            {tool === 'learning-plan' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block"><span className="label">{t(lang, "Weeks", "أسابيع")}</span><input className="input" value={weeks} onChange={(e) => setWeeks(e.target.value)} /></label>
                <label className="block"><span className="label">{t(lang, "Hours per week", "ساعات في الأسبوع")}</span><input className="input" value={hours} onChange={(e) => setHours(e.target.value)} /></label>
              </div>
            ) : null}
            <label className="block">
              <span className="label">{t(lang, "Extra context (optional)", "سياق إضافي (اختياري)")}</span>
              <textarea className="textarea" rows={2} placeholder={t(lang, "Anything the assistant should know", "أي حاجة تحب المساعد يعرفها")} value={extra} onChange={(e) => setExtra(e.target.value)} />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={run} disabled={running || !status.available || left <= 0} className="btn-primary">
              {running ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} {running ? 'Thinking…' : 'Run'}
            </button>
            {left <= 0 ? <span className="text-sm text-amber-700">{t(lang, "Monthly assistant limit reached.", "وصلت حد المساعد الشهري.")}</span> : null}
            <span className="text-xs text-slate-500">{t(lang, "Free to use. What you type is sent to a free shared service.", "مجاني للاستخدام. اللي بتكتبه بيتبعت لخدمة مشتركة مجانية.")}</span>
          </div>
        </div>

        {error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
            <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={15} /> {t(lang, "No answer produced", "مفيش إجابة اتولدت")}</p>
            <p className="mt-1">{error}</p>
          </div>
        ) : null}

        {output ? (
          <div className="card card-pad">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs text-slate-500">{meta ? `${meta.provider} · ${meta.model}` : t(lang, 'Model', 'الموديل')}</p>
              <button onClick={copy} className="btn-secondary btn-sm">{copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t(lang, 'Copied', 'اتنسخ') : t(lang, 'Copy', 'نسخ')}</button>
            </div>
            <Markdown text={output} />
            <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
              {t(lang, "Assistant output can be wrong. Check every fact before you put it in an application - CAREERX does not verify model output.", "مخرجات المساعد ممكن تغلط. راجع كل معلومة قبل ما تحطها في طلب، والمنصة مش بتتحقق من كلام الموديل.")}
            </p>
          </div>
        ) : (
          <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
            <Sparkles size={22} className="text-brand-400" />
            <p className="mt-3 text-sm font-medium text-slate-700">{t(lang, "Output appears here", "النتيجة هتظهر هنا")}</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              {t(lang, "The assistant only sees the facts on your profile and whatever you paste above. It is instructed to mark missing facts instead of inventing them.", "المساعد بيشوف بيانات حسابك واللي بتلصقه فوق بس، ومتعليم إنه يعلّم على الناقص بدل ما يخترعه.")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
