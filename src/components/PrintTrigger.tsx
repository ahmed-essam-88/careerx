'use client';

import { useEffect } from 'react';
import { useLang } from "@/lib/useLang";
import { t } from "@/lib/i18n";

export function PrintTrigger({ auto = true }: { auto?: boolean }) {
  const lang = useLang();
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => window.print(), 600);
    return () => clearTimeout(timer);
  }, [auto]);

  return (
    <div className="no-print mx-auto mb-4 flex max-w-[794px] items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
      <p className="text-slate-600">Use your browser print dialog and choose <strong>{t(lang, "Save as PDF", "احفظ كـ PDF")}</strong>.</p>
      <button onClick={() => window.print()} className="btn-primary btn-sm">{t(lang, "Print / Save PDF", "اطبع / احفظ PDF")}</button>
    </div>
  );
}
