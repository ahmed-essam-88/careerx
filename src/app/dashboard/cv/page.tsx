import Link from 'next/link';
import { FileText, Plus, Copy, Trash2, Star, Download } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getAccount } from '@/lib/account';
import { formatDateTime } from '@/lib/utils';
import { createCvFromProfileAction, deleteCvAction, duplicateCvAction, setDefaultCvAction } from '@/app/actions/cv';
import { Alert, Badge, Card, EmptyState, SectionTitle } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'CV builder' };

export default async function CvListPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const account = await getAccount(user);
  const cvs = await prisma.cv.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }] });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "CV builder", "محرر السيرة")}</h1>
          <p className="mt-1 text-sm text-slate-600">{t(lang, `Multiple versions, live preview, PDF export. ${account.cvLeft} of ${account.plan.cvLimit} slots left.`, `نسخ متعددة ومعاينة فورية وتصدير PDF. فاضل ${account.cvLeft} من ${account.plan.cvLimit} مكان.`)}</p>
        </div>
        <form action={createCvFromProfileAction} className="flex flex-wrap items-end gap-2">
          <label className="block">
            <span className="label">{t(lang, "New CV", "سيرة جديدة")}</span>
            <input name="title" className="input" placeholder={t(lang, "Frontend CV", "سيرة واجهات")} />
          </label>
          <select name="template" className="select w-32" defaultValue="modern">
            <option value="modern">{t(lang, "Modern", "حديث")}</option>
            <option value="classic">{t(lang, "Classic", "كلاسيك")}</option>
            <option value="compact">{t(lang, "Compact", "مضغوط")}</option>
          </select>
          <button className="btn-primary"><Plus size={15} /> {t(lang, "Create", "إنشاء")}</button>
        </form>
      </div>

      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <Alert tone="info" title={t(lang, "Built from your profile", "مبني من بياناتك")}>
        {t(lang, "A new CV is filled from your profile and saved skills. Edit anything in the builder - your profile is not changed by CV edits.", "أي سيرة جديدة بتتبني من بياناتك ومهاراتك المحفوظة. عدّل اللي تحبه في المحرر، وتعديلات السيرة مش بتغيّر بيانات حسابك.")}
      </Alert>

      {cvs.length === 0 ? (
        <EmptyState title={t(lang, "No CVs yet", "مفيش سير لسه")} body={t(lang, "Create your first CV from your profile, then tailor it for each role.", "اعمل أول سيرة من بياناتك، وبعدين خصّصها لكل وظيفة.")} action={<Link href="/dashboard/profile" className="btn-secondary">{t(lang, "Complete your profile first", "كمّل بياناتك الأول")}</Link>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cvs.map((cv) => (
            <Card key={cv.id} className="card-pad">
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-700"><FileText size={18} /></span>
                {cv.isDefault ? <Badge tone="mint"><Star size={11} /> {t(lang, "Default", "افتراضي")}</Badge> : <Badge>{cv.template}</Badge>}
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">{cv.title}</h3>
              <p className="mt-0.5 text-xs text-slate-500">{t(lang, 'Updated', 'آخر تحديث')} {formatDateTime(cv.updatedAt)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/dashboard/cv/${cv.id}`} className="btn-primary btn-sm">{t(lang, "Edit", "تعديل")}</Link>
                <Link href={`/dashboard/cv/${cv.id}/print`} className="btn-secondary btn-sm"><Download size={13} /> {t(lang, "PDF", "PDF")}</Link>
                <form action={duplicateCvAction}><input type="hidden" name="id" value={cv.id} /><button className="btn-ghost btn-sm"><Copy size={13} /> {t(lang, "Copy", "نسخ")}</button></form>
                {!cv.isDefault ? (
                  <form action={setDefaultCvAction}><input type="hidden" name="id" value={cv.id} /><button className="btn-ghost btn-sm"><Star size={13} /> {t(lang, "Default", "افتراضي")}</button></form>
                ) : null}
                <form action={deleteCvAction}><input type="hidden" name="id" value={cv.id} /><button className="btn-ghost btn-sm text-rose-600"><Trash2 size={13} /> {t(lang, "Delete", "حذف")}</button></form>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="card-pad">
        <SectionTitle title={t(lang, "How the export works", "التصدير بيشتغل إزاي")} subtitle={t(lang, "No external service", "بدون خدمة خارجية")} />
        <p className="text-sm text-slate-600">
          {t(lang, "The PDF is produced by your browser's print engine from the same A4 layout you see in the preview. That keeps the feature free and means your CV never leaves the server. If you need a server-rendered PDF later, the print route is the single place to swap in a renderer.", "الـ PDF بيتولّد من محرك الطباعة في متصفحك من نفس تخطيط A4 اللي في المعاينة. كده الميزة بتبقى مجانية وسيرتك عمرها ما بتسيب السيرفر. لو احتجت PDF من السيرفر بعدين، مسار الطباعة هو المكان الوحيد اللي تبدل فيه بمحرك توليد.")}
        </p>
      </Card>
    </div>
  );
}
