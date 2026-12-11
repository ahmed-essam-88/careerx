import Link from 'next/link';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Account suspended' };

export default async function SuspendedPage() {
  const lang = await getLang();
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="card card-pad max-w-md text-center">
        <h1 className="text-xl font-semibold text-slate-900">{t(lang, "This account is suspended", "الحساب ده موقوف")}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {t(lang, "An administrator has paused access to this account. If you believe this is a mistake, contact support and include the email you signed up with.", "الإدارة أوقفت الوصول للحساب ده. لو في غلط، كلّم الدعم واذكر الإيميل اللي سجلت بيه.")}
        </p>
        <Link href="/login" className="btn-secondary mt-5">{t(lang, "Back to sign in", "رجوع لتسجيل الدخول")}</Link>
      </div>
    </div>
  );
}
