import Link from 'next/link';
import { redirect } from 'next/navigation';
import { loginAction } from '@/app/actions/auth';
import { getSessionUser } from '@/lib/auth';
import { Alert, Field } from '@/components/ui';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string; next?: string }> }) {
  const params = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(user.role === 'ADMIN' ? '/admin' : '/dashboard');

  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-semibold text-slate-900">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-600">Sign in to your CAREERX workspace.</p>

      {params.error ? <div className="mt-4"><Alert tone="error">{params.error}</Alert></div> : null}
      {params.message ? <div className="mt-4"><Alert tone="success">{params.message}</Alert></div> : null}

      <form action={loginAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={params.next ?? '/dashboard'} />
        <Field label="Email" htmlFor="email">
          <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@example.com" />
        </Field>
        <Field label="Password" htmlFor="password">
          <input id="password" name="password" type="password" autoComplete="current-password" required className="input" placeholder="Your password" />
        </Field>
        <div className="flex items-center justify-between text-sm">
          <Link href="/forgot-password" className="text-brand-700 hover:underline">Forgot password?</Link>
          <Link href="/register" className="text-slate-600 hover:text-slate-900">Create an account</Link>
        </div>
        <button type="submit" className="btn-primary w-full">Sign in</button>
      </form>

      <p className="mt-6 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
        Demo accounts created by the seed script are listed in LOCAL_SETUP.md. Change their passwords before exposing this instance publicly.
      </p>
    </div>
  );
}
