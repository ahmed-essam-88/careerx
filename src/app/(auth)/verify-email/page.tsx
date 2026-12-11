import Link from 'next/link';
import { verifyEmailAction } from '@/app/actions/auth';
import { Alert } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Verify email' };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">{t(lang, "Verify your email", "أكد إيميلك")}</h1>
      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}
      {params.token ? (
        <form action={verifyEmailAction} className="mt-6">
          <input type="hidden" name="token" value={params.token} />
          <button className="btn-primary w-full">{t(lang, "Confirm this email", "أكد الإيميل ده")}</button>
        </form>
      ) : (
        <div className="mt-4"><Alert tone="warn">{t(lang, "This page needs a verification token from your email.", "الصفحة دي محتاجة كود تأكيد من إيميلك.")}</Alert></div>
      )}
      <p className="mt-5 text-sm text-slate-600"><Link href="/login" className="text-brand-700 hover:underline">{t(lang, "Back to sign in", "رجوع لتسجيل الدخول")}</Link></p>
    </div>
  );
}
