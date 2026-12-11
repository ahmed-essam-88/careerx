import { getAiStatus } from '@/lib/ai';
import { getSettings } from '@/lib/settings';
import { saveSettingsAction } from '@/app/actions/admin';
import { Alert, Card, Field, SectionTitle } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Settings' };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const settings = await getSettings();
  const ai = await getAiStatus();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Settings", "الإعدادات")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Platform identity and the owner&apos;s payment details. These values appear to customers exactly as written.", "هوية المنصة وبيانات الدفع بتاعة المالك. القيم دي بتظهر للعملاء زي ما هي مكتوبة.")}</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Model provider", "مزوّد الموديل")} subtitle={ai.provider} />
        <p className={`rounded-lg px-3 py-2 text-xs ${ai.available ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>{ai.message}</p>
        <p className="mt-2 text-xs text-slate-500">Change AI settings with the <code>AI_PROVIDER</code>, <code>AI_BASE_URL</code> and <code>AI_MODEL</code> {t(lang, "environment variables. The app never falls back to a paid API.", "متغيرات البيئة. والتطبيق عمره ما بيرجع لـ API مدفوع.")}</p>
      </Card>

      <Card className="card-pad">
        <form action={saveSettingsAction} className="space-y-5">
          <div>
            <SectionTitle title={t(lang, "Platform", "المنصة")} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t(lang, "Site name", "اسم الموقع")} htmlFor="site.name"><input id="site.name" name="site.name" className="input" defaultValue={settings['site.name']} /></Field>
              <Field label={t(lang, "Support email", "إيميل الدعم")} htmlFor="site.supportEmail"><input id="site.supportEmail" name="site.supportEmail" className="input" defaultValue={settings['site.supportEmail']} /></Field>
              <div className="sm:col-span-2"><Field label={t(lang, "Tagline", "الشعار النصي")} htmlFor="site.tagline"><input id="site.tagline" name="site.tagline" className="input" defaultValue={settings['site.tagline']} /></Field></div>
            </div>
          </div>

          <div>
            <SectionTitle title={t(lang, "Owner payment account", "حساب الدفع للمالك")} subtitle={t(lang, "Every payment goes here. Never enter card numbers.", "كل المدفوعات بتظهر هنا. متدخلش أرقام كروت.")} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t(lang, "Bank name", "اسم البنك")} htmlFor="payments.bankName"><input id="payments.bankName" name="payments.bankName" className="input" defaultValue={settings['payments.bankName']} /></Field>
              <Field label={t(lang, "Account name", "اسم الحساب")} htmlFor="payments.accountName"><input id="payments.accountName" name="payments.accountName" className="input" defaultValue={settings['payments.accountName']} /></Field>
              <Field label={t(lang, "Account number", "رقم الحساب")} htmlFor="payments.accountNumber"><input id="payments.accountNumber" name="payments.accountNumber" className="input" defaultValue={settings['payments.accountNumber']} /></Field>
              <Field label={t(lang, "IBAN", "IBAN")} htmlFor="payments.iban"><input id="payments.iban" name="payments.iban" className="input" defaultValue={settings['payments.iban']} /></Field>
              <Field label={t(lang, "Currency", "العملة")} htmlFor="payments.currency"><input id="payments.currency" name="payments.currency" className="input" maxLength={3} defaultValue={settings['payments.currency']} /></Field>
              <Field label={t(lang, "Revenue account label", "اسم حساب الإيراد")} htmlFor="payments.revenueAccount" hint={t(lang, "Internal note, shown only in reports.", "ملاحظة داخلية تظهر في البلاغات بس.")}><input id="payments.revenueAccount" name="payments.revenueAccount" className="input" defaultValue={settings['payments.revenueAccount']} /></Field>
              <div className="sm:col-span-2"><Field label={t(lang, "Payment instructions", "تعليمات الدفع")} htmlFor="payments.instructions"><textarea id="payments.instructions" name="payments.instructions" className="textarea" rows={3} defaultValue={settings['payments.instructions']} /></Field></div>
            </div>
          </div>

          <div className="flex justify-end"><button className="btn-primary">{t(lang, "Save settings", "احفظ الإعدادات")}</button></div>
        </form>
      </Card>
    </div>
  );
}
