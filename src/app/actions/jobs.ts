'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { applicationSchema, firstError, formToObject } from '@/lib/validation';
import { audit } from '@/lib/audit';
import { notify } from '@/lib/notify';

export async function applyAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const raw = formToObject(formData);
  const parsed = applicationSchema.safeParse(raw);
  const jobId = String(formData.get('jobId') ?? '');
  if (!parsed.success) redirect(`/dashboard/jobs/${jobId}?error=${encodeURIComponent(firstError(parsed.error))}`);

  const job = await prisma.job.findFirst({ where: { id: parsed.data.jobId, status: 'PUBLISHED' }, include: { company: { include: { members: true } } } });
  if (!job) redirect('/dashboard/jobs?error=That%20job%20is%20not%20open');

  const existing = await prisma.application.findUnique({ where: { jobId_userId: { jobId: job.id, userId: user.id } } });
  if (existing) redirect(`/dashboard/applications/${existing.id}`);

  if (parsed.data.cvId) {
    const cv = await prisma.cv.findFirst({ where: { id: parsed.data.cvId, userId: user.id } });
    if (!cv) redirect(`/dashboard/jobs/${job.id}?error=Choose%20one%20of%20your%20own%20CVs`);
  }

  const application = await prisma.application.create({
    data: {
      jobId: job.id,
      userId: user.id,
      cvId: parsed.data.cvId || null,
      coverLetter: parsed.data.coverLetter || null,
      documentId: raw.documentId || null,
      events: { create: { status: 'SUBMITTED', note: 'Application submitted', actorId: user.id } },
    },
  });

  for (const member of job.company.members) {
    await notify({
      userId: member.userId,
      type: 'APPLICATION',
      title: `New application: ${job.title}`,
      body: `${user.name} applied for ${job.title}.`,
      href: `/employer/applications/${application.id}`,
      email: true,
    });
  }
  await notify({
    userId: user.id,
    type: 'APPLICATION',
    title: `Application sent: ${job.title}`,
    body: `Your application to ${job.company.name} was submitted.`,
    href: `/dashboard/applications/${application.id}`,
  });
  await audit({ actorId: user.id, action: 'application.create', entity: 'Application', entityId: application.id, meta: { jobId: job.id } });
  redirect(`/dashboard/applications/${application.id}?message=Application%20sent`);
}

export async function toggleSaveJobAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const jobId = String(formData.get('jobId') ?? '');
  const back = String(formData.get('back') ?? '/dashboard/jobs');
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) redirect(`${back}?error=Job%20not%20found`);
  const existing = await prisma.savedJob.findUnique({ where: { userId_jobId: { userId: user.id, jobId } } });
  if (existing) {
    await prisma.savedJob.delete({ where: { id: existing.id } });
  } else {
    await prisma.savedJob.create({ data: { userId: user.id, jobId } });
  }
  redirect(back);
}

export async function withdrawApplicationAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = String(formData.get('id') ?? '');
  const application = await prisma.application.findFirst({ where: { id, userId: user.id } });
  if (!application) redirect('/dashboard/applications?error=Application%20not%20found');
  if (['HIRED', 'REJECTED'].includes(application.status)) {
    redirect(`/dashboard/applications/${id}?error=This%20application%20can%20no%20longer%20be%20withdrawn`);
  }
  await prisma.$transaction([
    prisma.application.update({ where: { id }, data: { status: 'WITHDRAWN' } }),
    prisma.applicationEvent.create({ data: { applicationId: id, status: 'WITHDRAWN', note: 'Withdrawn by candidate', actorId: user.id } }),
  ]);
  await audit({ actorId: user.id, action: 'application.withdraw', entity: 'Application', entityId: id });
  redirect(`/dashboard/applications/${id}?message=Application%20withdrawn`);
}
