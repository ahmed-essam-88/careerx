import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { createCompanyAction } from '@/app/actions/employer';
import { Alert, Card, Field } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Create your company' };

export default async function EmployerOnboardingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const existing = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (existing) redirect('/employer');

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Create your company", "أنشئ شركتك")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "One company per account. You become the owner and can publish jobs after review.", "شركة واحدة لكل حساب. إنت بتبقى المالك وتقدر تنشر وظائف بعد المراجعة.")}</p>
      </div>
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      <Card className="card-pad">
        <form action={createCompanyAction} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label={t(lang, "Company name", "اسم الشركة")} htmlFor="name"><input id="name" name="name" className="input" required /></Field></div>
          <div className="sm:col-span-2"><Field label={t(lang, "Tagline", "الشعار النصي")} htmlFor="tagline"><input id="tagline" name="tagline" className="input" placeholder={t(lang, "What the company does in one line", "الشركة بتعمل إيه في سطر")} /></Field></div>
          <Field label={t(lang, "Industry", "المجال")} htmlFor="industry"><input id="industry" name="industry" className="input" placeholder={t(lang, "Software", "برمجيات")} /></Field>
          <Field label={t(lang, "Company size", "حجم الشركة")} htmlFor="size"><input id="size" name="size" className="input" placeholder="11-50" /></Field>
          <Field label={t(lang, "Location", "المكان")} htmlFor="location"><input id="location" name="location" className="input" placeholder="Cairo, Egypt" /></Field>
          <Field label={t(lang, "Website", "الموقع")} htmlFor="website"><input id="website" name="website" className="input" placeholder="https://" /></Field>
          <div className="sm:col-span-2"><Field label={t(lang, "About", "نبذة")} htmlFor="about"><textarea id="about" name={t(lang, "about", "عن")} className="textarea" rows={4} /></Field></div>
          <div className="sm:col-span-2"><button className="btn-primary w-full">{t(lang, "Create company", "إنشاء شركة")}</button></div>
        </form>
      </Card>
      <p className="text-xs text-slate-500">{t(lang, "Verification is manual: an administrator reviews the company before it is marked verified. Unverified companies can still publish one job.", "التوثيق يدوي: الإدارة بتراجع الشركة قبل ما تتعلّم كموثقة، والشركات غير الموثقة تقدر تنشر وظيفة واحدة.")}</p>
    </div>
  );
}
