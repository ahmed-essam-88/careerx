"use client";

import type { CvData } from '@/lib/cv';
import { useLang } from "@/lib/useLang";
import { t } from "@/lib/i18n";

function Section({ title, accent, children, serif }: { title: string; accent: string; children: React.ReactNode; serif?: boolean }) {
  return (
    <section className="mt-4 first:mt-0">
      <h3
        className={`mb-1.5 border-b pb-1 text-[11px] font-bold uppercase tracking-[0.14em] ${serif ? 'font-serif' : ''}`}
        style={{ color: accent, borderColor: `${accent}33` }}
      >
        {title}
      </h3>
      {children}
    </section>
  );
}

export function CvPreview({ data, template, accent }: { data: CvData; template: string; accent: string }) {
  const lang = useLang();
  const serif = template === 'classic';
  const compact = template === 'compact';
  const base = serif ? 'font-serif' : 'font-sans';
  const size = compact ? 'text-[11.5px] leading-[1.42]' : 'text-[12.5px] leading-[1.5]';

  return (
    <article
      className={`cv-print mx-auto w-full max-w-[794px] bg-white text-slate-800 shadow-sm ${base} ${size}`}
      style={{ padding: compact ? '28px 34px' : '40px 46px', minHeight: '1000px' }}
    >
      <header className={template === 'modern' ? 'border-l-4 pl-4' : serif ? 'text-center' : ''} style={template === 'modern' ? { borderColor: accent } : undefined}>
        <h1 className={`${compact ? 'text-[24px]' : 'text-[30px]'} font-bold leading-tight text-slate-900`}>{data.fullName || t(lang, 'Your Name', 'اسمك')}</h1>
        {data.headline ? <p className="mt-0.5 text-[13px] font-medium" style={{ color: accent }}>{data.headline}</p> : null}
        <p className="mt-1.5 text-[11px] text-slate-600">
          {[data.email, data.phone, data.location].filter(Boolean).join('  ·  ')}
        </p>
        {data.links.length ? <p className="text-[11px] text-slate-600">{data.links.join('  ·  ')}</p> : null}
      </header>

      {data.summary ? (
        <Section title={t(lang, "Summary", "الملخص")} accent={accent} serif={serif}>
          <p className="text-slate-700">{data.summary}</p>
        </Section>
      ) : null}

      {data.experience.length ? (
        <Section title={t(lang, "Experience", "الخبرة")} accent={accent} serif={serif}>
          <div className={compact ? 'space-y-2' : 'space-y-3'}>
            {data.experience.map((exp, i) => (
              <div key={i}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="font-semibold text-slate-900">{exp.role}{exp.company ? ` · ${exp.company}` : ''}</p>
                  <p className="text-[10.5px] text-slate-500">{[exp.start, exp.current ? 'Present' : exp.end].filter(Boolean).join(' – ')}</p>
                </div>
                {exp.location ? <p className="text-[10.5px] text-slate-500">{exp.location}</p> : null}
                {exp.bullets.filter(Boolean).length ? (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                    {exp.bullets.filter(Boolean).map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {data.projects.length ? (
        <Section title={t(lang, "Projects", "المشاريع")} accent={accent} serif={serif}>
          <div className="space-y-2">
            {data.projects.map((p, i) => (
              <div key={i}>
                <p className="font-semibold text-slate-900">{p.name}{p.tech ? <span className="font-normal text-slate-500"> — {p.tech}</span> : null}</p>
                <p className="text-slate-700">{p.description}{p.link ? <span className="text-slate-500"> ({p.link})</span> : null}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {data.education.length ? (
        <Section title={t(lang, "Education", "التعليم")} accent={accent} serif={serif}>
          <div className="space-y-1.5">
            {data.education.map((e, i) => (
              <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="text-slate-800">
                  <span className="font-semibold">{e.degree || t(lang, 'Degree', 'المؤهل')}</span>
                  {e.field ? `, ${e.field}` : ''} — {e.school}
                  {e.grade ? <span className="text-slate-500"> · {e.grade}</span> : null}
                </p>
                <p className="text-[10.5px] text-slate-500">{[e.start, e.end].filter(Boolean).join(' – ')}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {data.skills.length ? (
        <Section title={t(lang, "Skills", "المهارات")} accent={accent} serif={serif}>
          <p className="text-slate-700">{data.skills.join(' · ')}</p>
        </Section>
      ) : null}

      <div className={compact ? 'grid grid-cols-2 gap-4' : ''}>
        {data.certificates.length ? (
          <Section title={t(lang, "Certificates", "الشهادات")} accent={accent} serif={serif}>
            <ul className="space-y-0.5 text-slate-700">
              {data.certificates.map((c, i) => <li key={i}>{c.name}{c.issuer ? ` — ${c.issuer}` : ''}{c.year ? ` (${c.year})` : ''}</li>)}
            </ul>
          </Section>
        ) : null}

        {data.languages.length ? (
          <Section title={t(lang, "Languages", "اللغات")} accent={accent} serif={serif}>
            <p className="text-slate-700">{data.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}</p>
          </Section>
        ) : null}
      </div>

      {data.interests.length ? (
        <Section title={t(lang, "Interests", "الاهتمامات")} accent={accent} serif={serif}>
          <p className="text-slate-700">{data.interests.join(' · ')}</p>
        </Section>
      ) : null}
    </article>
  );
}
