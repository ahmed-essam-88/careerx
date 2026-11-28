import Link from 'next/link';
import { resetPasswordAction } from '@/app/actions/auth';
import { Alert, Field } from '@/components/ui';

export const metadata = { title: 'Choose a new password' };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const params = await searchParams;
  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">Choose a new password</h1>
      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}
      {!params.token ? (
        <div className="mt-4"><Alert tone="warn">This page needs a reset token. Open the link from your reset email.</Alert></div>
      ) : (
        <form action={resetPasswordAction} className="mt-6 space-y-4">
          <input type="hidden" name="token" value={params.token} />
          <Field label="New password" htmlFor="password">
            <input id="password" name="password" type="password" required className="input" autoComplete="new-password" />
          </Field>
          <Field label="Confirm password" htmlFor="confirm">
            <input id="confirm" name="confirm" type="password" required className="input" autoComplete="new-password" />
          </Field>
          <button className="btn-primary w-full">Update password</button>
        </form>
      )}
      <p className="mt-5 text-sm text-slate-600"><Link href="/login" className="text-brand-700 hover:underline">Back to sign in</Link></p>
    </div>
  );
}
