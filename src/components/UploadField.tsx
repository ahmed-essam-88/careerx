'use client';

import { useState } from 'react';
import { Loader2, Paperclip } from 'lucide-react';
import { useLang } from "@/lib/useLang";
import { t } from "@/lib/i18n";

export function UploadField({ name = 'documentId', label }: { name?: string; label?: string }) {
  const lang = useLang();
  const labelText = label ?? t(lang, 'Attach a document (optional)', 'أرفق مستند (اختياري)');
  const [value, setValue] = useState('');
  const [file, setFile] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload(f: File) {
    setBusy(true);
    setError('');
    const body = new FormData();
    body.append('file', f);
    const res = await fetch('/api/upload', { method: 'POST', body });
    const data = (await res.json().catch(() => ({}))) as { id?: string; name?: string; error?: string };
    if (res.ok && data.id) {
      setValue(data.id);
      setFile(data.name ?? f.name);
    } else {
      setError(data.error ?? t(lang, 'Upload failed', 'الرفع فشل'));
    }
    setBusy(false);
  }

  return (
    <div>
      <span className="label">{labelText}</span>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap items-center gap-2">
        <label className="btn-secondary btn-sm cursor-pointer">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Paperclip size={14} />} Choose file
          <input
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }}
          />
        </label>
        <span className="text-xs text-slate-500">{file || t(lang, 'PDF, DOC, DOCX, TXT or image up to 10 MB', 'PDF أو DOC أو DOCX أو TXT أو صورة لحد 10 ميجا')}</span>
        {value ? <button type="button" className="text-xs text-rose-600 hover:underline" onClick={() => { setValue(''); setFile(''); }}>{t(lang, "Remove", "إزالة")}</button> : null}
      </div>
      {error ? <p className="mt-1 text-xs text-rose-700">{error}</p> : null}
    </div>
  );
}
