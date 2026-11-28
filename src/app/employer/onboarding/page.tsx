import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { createCompanyAction } from '@/app/actions/employer';
import { Alert, Card, Field } from '@/components/ui';

export const metadata = { title: 'Create your company' };

export default async function EmployerOnboardingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const existing = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (existing) redirect('/employer');

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create your company</h1>
        <p className="mt-1 text-sm text-slate-600">One company per account. You become the owner and can publish jobs after review.</p>
      </div>
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      <Card className="card-pad">
        <form action={createCompanyAction} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Company name" htmlFor="name"><input id="name" name="name" className="input" required /></Field></div>
          <div className="sm:col-span-2"><Field label="Tagline" htmlFor="tagline"><input id="tagline" name="tagline" className="input" placeholder="What the company does in one line" /></Field></div>
          <Field label="Industry" htmlFor="industry"><input id="industry" name="industry" className="input" placeholder="Software" /></Field>
          <Field label="Company size" htmlFor="size"><input id="size" name="size" className="input" placeholder="11-50" /></Field>
          <Field label="Location" htmlFor="location"><input id="location" name="location" className="input" placeholder="Cairo, Egypt" /></Field>
          <Field label="Website" htmlFor="website"><input id="website" name="website" className="input" placeholder="https://" /></Field>
          <div className="sm:col-span-2"><Field label="About" htmlFor="about"><textarea id="about" name="about" className="textarea" rows={4} /></Field></div>
          <div className="sm:col-span-2"><button className="btn-primary w-full">Create company</button></div>
        </form>
      </Card>
      <p className="text-xs text-slate-500">Verification is manual: an administrator reviews the company before it is marked verified. Unverified companies can still publish one job.</p>
    </div>
  );
}
