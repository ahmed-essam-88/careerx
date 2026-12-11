import Link from 'next/link';
import { forgotPasswordAction } from '@/app/actions/auth';
import { Alert, Field } from '@/components/ui';
import { smtpConfigured } from '@/lib/email';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Reset password' };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">{t(lang, "Reset your password", "إعادة تعيين كلمة السر")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t(lang, "We will create a one-time link that expires in two hours.", "هنعمل رابط لمرة واحدة ينتهي بعد ساعتين.")}</p>
      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}
      {params.message ? <div className="mt-4"><Alert tone="success">{params.message}</Alert></div> : null}
      <form action={forgotPasswordAction} className="mt-6 space-y-4">
        <Field label={t(lang, "Email", "الإيميل")} htmlFor="email">
          <input id="email" name="email" type="email" required className="input" placeholder="you@example.com" />
        </Field>
        <button className="btn-primary w-full">{t(lang, "Create reset link", "اعمل رابط إعادة تعيين")}</button>
      </form>
      {!smtpConfigured() ? (
        <div className="mt-5">
          <Alert tone="warn" title={t(lang, "Email delivery is not configured", "إرسال البريد مش مضبوط")}>
            No SMTP account is set up, so the link cannot be emailed. Ask an administrator to open Admin → Email log and send you the link
            through a channel you trust, or configure free SMTP in <code>.env</code> {t(lang, "(see LOCAL_SETUP.md).", "(شوف LOCAL_SETUP.md).")}
          </Alert>
        </div>
      ) : null}
      <p className="mt-5 text-sm text-slate-600"><Link href="/login" className="text-brand-700 hover:underline">{t(lang, "Back to sign in", "رجوع لتسجيل الدخول")}</Link></p>
    </div>
  );
}
