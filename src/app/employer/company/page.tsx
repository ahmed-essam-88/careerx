import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { updateCompanyAction } from '@/app/actions/employer';
import { Alert, Badge, Card, Field } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";
import { statusLabel } from '@/lib/utils';

export const metadata = { title: 'Company profile' };

export default async function CompanyPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id }, include: { company: true } });
  if (!membership) redirect('/employer/onboarding');
  const c = membership.company;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Company profile", "ملف الشركة")}</h1>
          <p className="mt-1 text-sm text-slate-600">{t(lang, "What candidates see on your job pages.", "اللي المتقدمين بيشوفوه في صفحات وظائفك.")}</p>
        </div>
        <Badge tone={c.verificationStatus === 'VERIFIED' ? 'mint' : c.verificationStatus === 'REJECTED' ? 'rose' : 'amber'}>
          {statusLabel(c.verificationStatus, lang)}
        </Badge>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      <Card className="card-pad">
        <form action={updateCompanyAction} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label={t(lang, "Company name", "اسم الشركة")} htmlFor="name"><input id="name" name="name" className="input" required defaultValue={c.name} /></Field></div>
          <div className="sm:col-span-2"><Field label={t(lang, "Tagline", "الشعار النصي")} htmlFor="tagline"><input id="tagline" name="tagline" className="input" defaultValue={c.tagline ?? ''} /></Field></div>
          <Field label={t(lang, "Industry", "المجال")} htmlFor="industry"><input id="industry" name="industry" className="input" defaultValue={c.industry ?? ''} /></Field>
          <Field label={t(lang, "Size", "الحجم")} htmlFor="size"><input id="size" name="size" className="input" defaultValue={c.size ?? ''} /></Field>
          <Field label={t(lang, "Location", "المكان")} htmlFor="location"><input id="location" name="location" className="input" defaultValue={c.location ?? ''} /></Field>
          <Field label={t(lang, "Website", "الموقع")} htmlFor="website"><input id="website" name="website" className="input" defaultValue={c.website ?? ''} /></Field>
          <div className="sm:col-span-2"><Field label={t(lang, "About", "نبذة")} htmlFor="about"><textarea id="about" name={t(lang, "about", "عن")} className="textarea" rows={5} defaultValue={c.about ?? ''} /></Field></div>
          <div className="sm:col-span-2"><button className="btn-primary">{t(lang, "Save company", "احفظ الشركة")}</button></div>
        </form>
      </Card>
    </div>
  );
}
