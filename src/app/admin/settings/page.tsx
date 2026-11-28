import { getAiStatus } from '@/lib/ai';
import { getSettings } from '@/lib/settings';
import { saveSettingsAction } from '@/app/actions/admin';
import { Alert, Card, Field, SectionTitle } from '@/components/ui';

export const metadata = { title: 'Settings' };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const params = await searchParams;
  const settings = await getSettings();
  const ai = await getAiStatus();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">Platform identity and the owner&apos;s payment details. These values appear to customers exactly as written.</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <Card className="card-pad">
        <SectionTitle title="AI provider" subtitle={ai.provider} />
        <p className={`rounded-lg px-3 py-2 text-xs ${ai.available ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>{ai.message}</p>
        <p className="mt-2 text-xs text-slate-500">Change AI settings with the <code>AI_PROVIDER</code>, <code>AI_BASE_URL</code> and <code>AI_MODEL</code> environment variables. The app never falls back to a paid API.</p>
      </Card>

      <Card className="card-pad">
        <form action={saveSettingsAction} className="space-y-5">
          <div>
            <SectionTitle title="Platform" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Site name" htmlFor="site.name"><input id="site.name" name="site.name" className="input" defaultValue={settings['site.name']} /></Field>
              <Field label="Support email" htmlFor="site.supportEmail"><input id="site.supportEmail" name="site.supportEmail" className="input" defaultValue={settings['site.supportEmail']} /></Field>
              <div className="sm:col-span-2"><Field label="Tagline" htmlFor="site.tagline"><input id="site.tagline" name="site.tagline" className="input" defaultValue={settings['site.tagline']} /></Field></div>
            </div>
          </div>

          <div>
            <SectionTitle title="Owner payment account" subtitle="Every payment goes here. Never enter card numbers." />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Bank name" htmlFor="payments.bankName"><input id="payments.bankName" name="payments.bankName" className="input" defaultValue={settings['payments.bankName']} /></Field>
              <Field label="Account name" htmlFor="payments.accountName"><input id="payments.accountName" name="payments.accountName" className="input" defaultValue={settings['payments.accountName']} /></Field>
              <Field label="Account number" htmlFor="payments.accountNumber"><input id="payments.accountNumber" name="payments.accountNumber" className="input" defaultValue={settings['payments.accountNumber']} /></Field>
              <Field label="IBAN" htmlFor="payments.iban"><input id="payments.iban" name="payments.iban" className="input" defaultValue={settings['payments.iban']} /></Field>
              <Field label="Currency" htmlFor="payments.currency"><input id="payments.currency" name="payments.currency" className="input" maxLength={3} defaultValue={settings['payments.currency']} /></Field>
              <Field label="Revenue account label" htmlFor="payments.revenueAccount" hint="Internal note, shown only in reports."><input id="payments.revenueAccount" name="payments.revenueAccount" className="input" defaultValue={settings['payments.revenueAccount']} /></Field>
              <div className="sm:col-span-2"><Field label="Payment instructions" htmlFor="payments.instructions"><textarea id="payments.instructions" name="payments.instructions" className="textarea" rows={3} defaultValue={settings['payments.instructions']} /></Field></div>
            </div>
          </div>

          <div className="flex justify-end"><button className="btn-primary">Save settings</button></div>
        </form>
      </Card>
    </div>
  );
}
