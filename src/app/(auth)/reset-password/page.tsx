import Link from 'next/link';
import { resetPasswordAction } from '@/app/actions/auth';
import { Alert, Field } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Choose a new password' };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">{t(lang, "Choose a new password", "اختار كلمة سر جديدة")}</h1>
      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}
      {!params.token ? (
        <div className="mt-4"><Alert tone="warn">{t(lang, "This page needs a reset token. Open the link from your reset email.", "الصفحة دي محتاجة كود إعادة تعيين. افتح الرابط اللي في إيميل الإعادة.")}</Alert></div>
      ) : (
        <form action={resetPasswordAction} className="mt-6 space-y-4">
          <input type="hidden" name="token" value={params.token} />
          <Field label={t(lang, "New password", "كلمة السر الجديدة")} htmlFor="password">
            <input id="password" name="password" type="password" required className="input" autoComplete="new-password" />
          </Field>
          <Field label={t(lang, "Confirm password", "أكد كلمة السر")} htmlFor="confirm">
            <input id="confirm" name={t(lang, "confirm", "تأكيد")} type="password" required className="input" autoComplete="new-password" />
          </Field>
          <button className="btn-primary w-full">{t(lang, "Update password", "حدّث كلمة السر")}</button>
        </form>
      )}
      <p className="mt-5 text-sm text-slate-600"><Link href="/login" className="text-brand-700 hover:underline">{t(lang, "Back to sign in", "رجوع لتسجيل الدخول")}</Link></p>
    </div>
  );
}
