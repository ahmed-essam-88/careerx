import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatDate } from '@/lib/utils';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Certificate verification' };

export default async function VerifyCertificatePage({ params }: { params: Promise<{ code: string }> }) {
  const lang = await getLang();
  const { code } = await params;
  const certificate = await prisma.certificate.findUnique({ where: { code }, include: { user: true } });

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-card">
        <Link href="/" className="text-sm font-bold tracking-wide text-slate-900">CAREERX</Link>
        <h1 className="mt-6 text-lg font-semibold text-slate-900">{t(lang, "Certificate verification", "التحقق من الشهادات")}</h1>
        {certificate ? (
          <>
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              {t(lang, "This certificate is valid.", "الشهادة دي صحيحة.")}
            </div>
            <dl className="mt-5 space-y-2 text-left text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">{t(lang, "Holder", "صاحب الحساب")}</dt><dd className="font-medium text-slate-900">{certificate.user.name}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">{t(lang, "Certificate", "الشهادة")}</dt><dd className="text-slate-800">{certificate.title}</dd></div>
              {certificate.skillName ? <div className="flex justify-between"><dt className="text-slate-500">{t(lang, "Skill", "المهارة")}</dt><dd className="text-slate-800">{certificate.skillName}</dd></div> : null}
              {certificate.score ? <div className="flex justify-between"><dt className="text-slate-500">{t(lang, "Score", "الدرجة")}</dt><dd className="text-slate-800">{certificate.score}%</dd></div> : null}
              <div className="flex justify-between"><dt className="text-slate-500">{t(lang, "Issued", "تاريخ الإصدار")}</dt><dd className="text-slate-800">{formatDate(certificate.issuedAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">{t(lang, "Code", "الكود")}</dt><dd className="font-mono text-xs text-slate-700">{certificate.code}</dd></div>
            </dl>
          </>
        ) : (
          <>
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{t(lang, "No certificate matches this code.", "مفيش شهادة مطابقة للكود ده.")}</div>
            <p className="mt-4 text-xs text-slate-500">{t(lang, "Codes are case-sensitive. Check the link from the certificate email or the candidate profile.", "الأكواد حساسة لحالة الحروف. راجع الرابط اللي في إيميل الشهادة أو ملف المتقدم.")}</p>
          </>
        )}
        <p className="mt-6 text-xs text-slate-400">{t(lang, "CAREERX certificates confirm a passed assessment on this platform. They are not accredited qualifications.", "شهادات CAREERX بتأكد إنك عدّيت اختبار على المنصة، وهي مش مؤهلات معتمدة.")}</p>
      </div>
    </div>
  );
}
