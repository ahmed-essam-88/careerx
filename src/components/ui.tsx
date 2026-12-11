import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export async function Card({ children, className }: { children: ReactNode; className?: string }) {
  const lang = await getLang();
  return <div className={cn('card', className)}>{children}</div>;
}

export async function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export async function StatCard({
  label, value, hint, icon, tone = 'brand',
}: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: 'brand' | 'mint' | 'amber' | 'violet' }) {
  const tones: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-700',
    mint: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    violet: 'bg-violet-50 text-violet-700',
  };
  return (
    <div className="card card-pad">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
          {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        </div>
        {icon ? <span className={cn('rounded-lg p-2', tones[tone])}>{icon}</span> : null}
      </div>
    </div>
  );
}

export async function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'brand' | 'mint' | 'amber' | 'rose' | 'violet' }) {
  const map = {
    slate: 'badge-slate', brand: 'badge-brand', mint: 'badge-mint',
    amber: 'badge-amber', rose: 'badge-rose', violet: 'badge-violet',
  } as const;
  return <span className={map[tone]}>{children}</span>;
}

export async function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      {body ? <p className="mt-1 max-w-md text-sm text-slate-500">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export async function Alert({ tone = 'info', title, children }: { tone?: 'info' | 'success' | 'warn' | 'error'; title?: string; children?: ReactNode }) {
  const tones = {
    info: 'border-brand-200 bg-brand-50 text-brand-900',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    warn: 'border-amber-200 bg-amber-50 text-amber-900',
    error: 'border-rose-200 bg-rose-50 text-rose-900',
  } as const;
  return (
    <div className={cn('rounded-lg border px-3.5 py-3 text-sm', tones[tone])}>
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <div className={title ? 'mt-1' : ''}>{children}</div> : null}
    </div>
  );
}

export async function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export async function SampleDataNotice({ compact = false }: { compact?: boolean }) {
  const lang = await getLang();
  return (
    <div className={cn('flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900', compact ? '' : 'mb-4')}>
      <span className="mt-0.5 font-semibold">{t(lang, "Sample data", "بيانات تجريبية")}</span>
      <span>{t(lang, "Companies, jobs and applications marked “sample” are demo content seeded for evaluation. They are not real vacancies.", "الشركات والوظائف والطلبات المعلّمة بـ«تجريبي» محتوى ديمو اتحط للتقييم، ومش وظائف حقيقية.")}</span>
    </div>
  );
}

export async function Pagination({ page, pages, basePath, query }: { page: number; pages: number; basePath: string; query?: Record<string, string | undefined> }) {
  const lang = await getLang();
  if (pages <= 1) return null;
  const href = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query ?? {})) if (v) params.set(k, v);
    params.set('page', String(p));
    return `${basePath}?${params.toString()}`;
  };
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-slate-500">{t(lang, `Page ${page} of ${pages}`, `صفحة ${page} من ${pages}`)}</span>
      <div className="flex gap-2">
        {page > 1 ? <Link className="btn-secondary btn-sm" href={href(page - 1)}>{t(lang, "Previous", "السابق")}</Link> : null}
        {page < pages ? <Link className="btn-secondary btn-sm" href={href(page + 1)}>{t(lang, "Next", "التالي")}</Link> : null}
      </div>
    </div>
  );
}

export async function Avatar({ name, color = '#365df5', size = 40 }: { name: string; color?: string; size?: number }) {
  const letters = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, background: color, fontSize: size * 0.38 }}
    >
      {letters || '?'}
    </span>
  );
}
