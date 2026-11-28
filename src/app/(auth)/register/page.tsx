import Link from 'next/link';
import { redirect } from 'next/navigation';
import { registerAction } from '@/app/actions/auth';
import { getSessionUser } from '@/lib/auth';
import { Alert, Field } from '@/components/ui';

export const metadata = { title: 'Create account' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const user = await getSessionUser();
  if (user) redirect('/dashboard');

  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">Create your account</h1>
      <p className="mt-1 text-sm text-slate-600">Free forever for candidates. No card, no trial.</p>

      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}

      <form action={registerAction} className="mt-6 space-y-4">
        <Field label="Full name" htmlFor="name">
          <input id="name" name="name" required className="input" placeholder="Ahmed Essam" autoComplete="name" />
        </Field>
        <Field label="Email" htmlFor="email">
          <input id="email" name="email" type="email" required className="input" placeholder="you@example.com" autoComplete="email" />
        </Field>
        <Field label="Password" htmlFor="password" hint="At least 8 characters, with a letter and a number.">
          <input id="password" name="password" type="password" required className="input" placeholder="Choose a strong password" autoComplete="new-password" />
        </Field>
        <button type="submit" className="btn-primary w-full">Create account</button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        Already have an account? <Link href="/login" className="text-brand-700 hover:underline">Sign in</Link>
      </p>
      <p className="mt-6 text-xs text-slate-500">
        By creating an account you agree that demo company and job data is sample content, and that AI output must be reviewed before you use it.
      </p>
    </div>
  );
}
