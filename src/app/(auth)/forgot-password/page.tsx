import Link from 'next/link';
import { forgotPasswordAction } from '@/app/actions/auth';
import { Alert, Field } from '@/components/ui';
import { smtpConfigured } from '@/lib/email';

export const metadata = { title: 'Reset password' };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">Reset your password</h1>
      <p className="mt-1 text-sm text-slate-600">We will create a one-time link that expires in two hours.</p>
      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}
      {params.message ? <div className="mt-4"><Alert tone="success">{params.message}</Alert></div> : null}
      <form action={forgotPasswordAction} className="mt-6 space-y-4">
        <Field label="Email" htmlFor="email">
          <input id="email" name="email" type="email" required className="input" placeholder="you@example.com" />
        </Field>
        <button className="btn-primary w-full">Create reset link</button>
      </form>
      {!smtpConfigured() ? (
        <div className="mt-5">
          <Alert tone="warn" title="Email delivery is not configured">
            No SMTP account is set up, so the link cannot be emailed. Ask an administrator to open Admin → Email log and send you the link
            through a channel you trust, or configure free SMTP in <code>.env</code> (see LOCAL_SETUP.md).
          </Alert>
        </div>
      ) : null}
      <p className="mt-5 text-sm text-slate-600"><Link href="/login" className="text-brand-700 hover:underline">Back to sign in</Link></p>
    </div>
  );
}
