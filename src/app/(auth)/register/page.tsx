import Link from 'next/link';
import { redirect } from 'next/navigation';
import { registerAction } from '@/app/actions/auth';
import { getSessionUser } from '@/lib/auth';
import { Alert, Field } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Create account' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await getSessionUser();
  if (user) redirect('/dashboard');

  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">{t(lang, "Create your account", "أنشئ حسابك")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t(lang, "Free forever for candidates. No card, no trial.", "مجاني للمتقدمين على طول، بدون كارت وبدون فترة تجربة.")}</p>

      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}

      <form action={registerAction} className="mt-6 space-y-4">
        <Field label={t(lang, "Full name", "الاسم بالكامل")} htmlFor="name">
          <input id="name" name="name" required className="input" placeholder="Ahmed Essam" autoComplete="name" />
        </Field>
        <Field label={t(lang, "Email", "الإيميل")} htmlFor="email">
          <input id="email" name="email" type="email" required className="input" placeholder="you@example.com" autoComplete="email" />
        </Field>
        <Field label={t(lang, "Password", "كلمة السر")} htmlFor="password" hint={t(lang, "At least 8 characters, with a letter and a number.", "8 حروف على الأقل، فيهم حرف ورقم.")}>
          <input id="password" name="password" type="password" required className="input" placeholder={t(lang, "Choose a strong password", "اختار كلمة سر قوية")} autoComplete="new-password" />
        </Field>
        <button type="submit" className="btn-primary w-full">{t(lang, "Create account", "إنشاء حساب")}</button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        Already have an account? <Link href="/login" className="text-brand-700 hover:underline">{t(lang, "Sign in", "تسجيل الدخول")}</Link>
      </p>
      <p className="mt-6 text-xs text-slate-500">
        {t(lang, "By creating an account you agree that demo company and job data is sample content, and that assistant output must be reviewed before you use it.", "بإنشاء حسابك إنت موافق إن بيانات الشركات والوظائف دي محتوى تجريبي، وإن كلام المساعد لازم يتراجع قبل استخدامه.")}
      </p>
    </div>
  );
}
