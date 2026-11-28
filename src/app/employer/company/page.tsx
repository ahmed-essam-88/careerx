import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { updateCompanyAction } from '@/app/actions/employer';
import { Alert, Badge, Card, Field } from '@/components/ui';

export const metadata = { title: 'Company profile' };

export default async function CompanyPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id }, include: { company: true } });
  if (!membership) redirect('/employer/onboarding');
  const c = membership.company;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Company profile</h1>
          <p className="mt-1 text-sm text-slate-600">What candidates see on your job pages.</p>
        </div>
        <Badge tone={c.verificationStatus === 'VERIFIED' ? 'mint' : c.verificationStatus === 'REJECTED' ? 'rose' : 'amber'}>
          {c.verificationStatus.toLowerCase()}
        </Badge>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      <Card className="card-pad">
        <form action={updateCompanyAction} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Company name" htmlFor="name"><input id="name" name="name" className="input" required defaultValue={c.name} /></Field></div>
          <div className="sm:col-span-2"><Field label="Tagline" htmlFor="tagline"><input id="tagline" name="tagline" className="input" defaultValue={c.tagline ?? ''} /></Field></div>
          <Field label="Industry" htmlFor="industry"><input id="industry" name="industry" className="input" defaultValue={c.industry ?? ''} /></Field>
          <Field label="Size" htmlFor="size"><input id="size" name="size" className="input" defaultValue={c.size ?? ''} /></Field>
          <Field label="Location" htmlFor="location"><input id="location" name="location" className="input" defaultValue={c.location ?? ''} /></Field>
          <Field label="Website" htmlFor="website"><input id="website" name="website" className="input" defaultValue={c.website ?? ''} /></Field>
          <div className="sm:col-span-2"><Field label="About" htmlFor="about"><textarea id="about" name="about" className="textarea" rows={5} defaultValue={c.about ?? ''} /></Field></div>
          <div className="sm:col-span-2"><button className="btn-primary">Save company</button></div>
        </form>
      </Card>
    </div>
  );
}
