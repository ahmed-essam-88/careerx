import Link from 'next/link';
import { redirect } from 'next/navigation';
import { loginAction } from '@/app/actions/auth';
import { getSessionUser } from '@/lib/auth';
import { Alert, Field } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string; next?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(user.role === 'ADMIN' ? '/admin' : '/dashboard');

  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">{t(lang, "Welcome back", "أهلاً بيك تاني")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t(lang, "Sign in to your CAREERX workspace.", "ادخل على مساحتك في CAREERX.")}</p>

      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}
      {params.message ? <div className="mt-4"><Alert tone="success">{params.message}</Alert></div> : null}

      <form action={loginAction} className="mt-6 space-y-4">
        <input type="hidden" name={t(lang, "next", "التالي")} value={params.next ?? '/dashboard'} />
        <Field label={t(lang, "Email", "الإيميل")} htmlFor="email">
          <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@example.com" />
        </Field>
        <Field label={t(lang, "Password", "كلمة السر")} htmlFor="password">
          <input id="password" name="password" type="password" autoComplete="current-password" required className="input" placeholder={t(lang, "Your password", "كلمة السر")} />
        </Field>
        <div className="flex items-center justify-between text-sm">
          <Link href="/forgot-password" className="text-brand-700 hover:underline">{t(lang, "Forgot password?", "نسيت كلمة السر؟")}</Link>
          <Link href="/register" className="text-slate-600 hover:text-slate-900">{t(lang, "Create an account", "اعمل حساب")}</Link>
        </div>
        <button type="submit" className="btn-primary w-full">{t(lang, "Sign in", "تسجيل الدخول")}</button>
      </form>

      <p className="mt-6 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
        {t(lang, "Demo accounts created by the seed script are listed in LOCAL_SETUP.md. Change their passwords before exposing this instance publicly.", "حسابات الديمو اللي أنشأها سكربت البداية موجودة في LOCAL_SETUP.md. غيّر كلمات سرها قبل ما تفتح النسخة للناس.")}
      </p>
    </div>
  );
}
