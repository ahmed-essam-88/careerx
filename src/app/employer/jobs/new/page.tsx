import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { createJobAction } from '@/app/actions/employer';
import { JobForm } from '@/components/JobForm';
import { Alert, Card } from '@/components/ui';

export const metadata = { title: 'Post a job' };

export default async function NewJobPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (!membership) redirect('/employer/onboarding');

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Post a job</h1>
        <p className="mt-1 text-sm text-slate-600">Clear requirements get better applicants. You can save as a draft and publish later.</p>
      </div>
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      <Card className="card-pad"><JobForm action={createJobAction} submitLabel="Save job" /></Card>
    </div>
  );
}
