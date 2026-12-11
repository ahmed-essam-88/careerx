import { redirect } from 'next/navigation';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export default async function VerifyIndex() {
  const lang = await getLang();
  async function go(formData: FormData) {
    'use server';
    const code = String(formData.get('code') ?? '').trim();
    redirect(code ? `/verify/${encodeURIComponent(code)}` : '/verify');
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <form action={go} className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-card">
        <h1 className="text-lg font-semibold text-slate-900">{t(lang, "Verify a CAREERX certificate", "تحقق من شهادة CAREERX")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Enter the code printed on the certificate.", "اكتب الكود المطبوع على الشهادة.")}</p>
        <input name="code" className="input mt-4" placeholder="CX-XXXXXXXXXX" required />
        <button className="btn-primary mt-3 w-full">{t(lang, "Verify", "تأكيد")}</button>
      </form>
    </div>
  );
}
