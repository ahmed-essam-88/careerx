import Link from 'next/link';

export const metadata = { title: 'Account suspended' };

export default function SuspendedPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="card card-pad max-w-md text-center">
        <h1 className="text-xl font-semibold text-slate-900">This account is suspended</h1>
        <p className="mt-2 text-sm text-slate-600">
          An administrator has paused access to this account. If you believe this is a mistake, contact support and include the email you signed up with.
        </p>
        <Link href="/login" className="btn-secondary mt-5">Back to sign in</Link>
      </div>
    </div>
  );
}
