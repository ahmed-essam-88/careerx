'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { companySchema, firstError, formToObject, jobSchema } from '@/lib/validation';
import { getAccount } from '@/lib/account';
import { audit } from '@/lib/audit';
import { notify } from '@/lib/notify';
import { slugify } from '@/lib/utils';

async function membershipFor(userId: string) {
  return prisma.companyMember.findFirst({ where: { userId }, include: { company: true }, orderBy: { createdAt: 'asc' } });
}

export async function createCompanyAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = companySchema.safeParse(formToObject(formData));
  if (!parsed.success) redirect(`/employer/onboarding?error=${encodeURIComponent(firstError(parsed.error))}`);

  const existing = await membershipFor(user.id);
  if (existing) redirect('/employer');

  const base = slugify(parsed.data.name) || `company-${Date.now()}`;
  let slug = base;
  let n = 1;
  while (await prisma.company.findUnique({ where: { slug } })) slug = `${base}-${n++}`;

  const company = await prisma.company.create({
    data: {
      ...parsed.data,
      slug,
      isSample: false,
      verificationStatus: 'PENDING',
      members: { create: { userId: user.id, role: 'OWNER' } },
    },
  });
  await audit({ actorId: user.id, action: 'company.create', entity: 'Company', entityId: company.id });
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } });
  for (const admin of admins) {
    await notify({ userId: admin.id, type: 'COMPANY', title: `Company verification requested: ${company.name}`, href: '/admin/companies' });
  }
  redirect('/employer?message=Company%20created.%20Verification%20is%20pending.');
}

export async function updateCompanyAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const membership = await membershipFor(user.id);
  if (!membership || !['OWNER', 'MANAGER'].includes(membership.role)) redirect('/employer?error=Not%20authorised');
  const parsed = companySchema.safeParse(formToObject(formData));
  if (!parsed.success) redirect(`/employer/company?error=${encodeURIComponent(firstError(parsed.error))}`);
  await prisma.company.update({ where: { id: membership.companyId }, data: parsed.data });
  await audit({ actorId: user.id, action: 'company.update', entity: 'Company', entityId: membership.companyId });
  redirect('/employer/company?message=Company%20updated');
}

export async function createJobAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const membership = await membershipFor(user.id);
  if (!membership) redirect('/employer/onboarding');
  const account = await getAccount(user);

  const raw = formToObject(formData);
  const parsed = jobSchema.safeParse(raw);
  if (!parsed.success) redirect(`/employer/jobs/new?error=${encodeURIComponent(firstError(parsed.error))}`);

  const jobCount = await prisma.job.count({ where: { companyId: membership.companyId } });
  const limit = membership.company.verificationStatus === 'VERIFIED' ? account.plan.jobPostsLimit : 1;
  if (jobCount >= limit) {
    redirect(`/employer/jobs?error=${encodeURIComponent(`Your plan allows ${limit} job post${limit === 1 ? '' : 's'}. Close one or upgrade.`)}`);
  }

  const status = String(raw.publish) === '1' ? 'PUBLISHED' : 'DRAFT';
  const job = await prisma.job.create({
    data: {
      companyId: membership.companyId,
      postedById: user.id,
      isSample: false,
      status,
      title: parsed.data.title,
      description: parsed.data.description,
      responsibilities: parsed.data.responsibilities || null,
      requirements: parsed.data.requirements || null,
      category: parsed.data.category,
      employmentType: parsed.data.employmentType,
      experienceLevel: parsed.data.experienceLevel,
      location: parsed.data.location,
      remote: parsed.data.remote,
      salaryMin: parsed.data.salaryMin ?? null,
      salaryMax: parsed.data.salaryMax ?? null,
      currency: parsed.data.currency,
      skillsCsv: parsed.data.skills,
    },
  });
  await audit({ actorId: user.id, action: 'job.create', entity: 'Job', entityId: job.id, meta: { status } });
  redirect(`/employer/jobs/${job.id}?message=Job%20saved`);
}

export async function updateJobAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const membership = await membershipFor(user.id);
  if (!membership) redirect('/employer/onboarding');
  const id = String(formData.get('id') ?? '');
  const job = await prisma.job.findFirst({ where: { id, companyId: membership.companyId } });
  if (!job) redirect('/employer/jobs?error=Job%20not%20found');

  const raw = formToObject(formData);
  const parsed = jobSchema.safeParse(raw);
  if (!parsed.success) redirect(`/employer/jobs/${id}?error=${encodeURIComponent(firstError(parsed.error))}`);

  await prisma.job.update({
    where: { id },
    data: {
      ...parsed.data,
      responsibilities: parsed.data.responsibilities || null,
      requirements: parsed.data.requirements || null,
      salaryMin: parsed.data.salaryMin ?? null,
      salaryMax: parsed.data.salaryMax ?? null,
      skillsCsv: parsed.data.skills,
      status: String(raw.publish) === '1' ? 'PUBLISHED' : job.status,
    },
  });
  await audit({ actorId: user.id, action: 'job.update', entity: 'Job', entityId: id });
  redirect(`/employer/jobs/${id}?message=Job%20updated`);
}

export async function setJobStatusAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const membership = await membershipFor(user.id);
  if (!membership) redirect('/employer/onboarding');
  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? 'CLOSED');
  const job = await prisma.job.findFirst({ where: { id, companyId: membership.companyId } });
  if (!job) redirect('/employer/jobs?error=Job%20not%20found');
  await prisma.job.update({ where: { id }, data: { status } });
  await audit({ actorId: user.id, action: 'job.status', entity: 'Job', entityId: id, meta: { status } });
  redirect(`/employer/jobs/${id}?message=Job%20${status.toLowerCase()}`);
}

export async function updateApplicationStageAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const membership = await membershipFor(user.id);
  if (!membership) redirect('/employer/onboarding');
  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? '');
  const note = String(formData.get('note') ?? '').slice(0, 500);
  const allowed = ['REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];
  if (!allowed.includes(status)) redirect(`/employer/applications/${id}?error=Unknown%20stage`);

  const application = await prisma.application.findFirst({
    where: { id, job: { companyId: membership.companyId } },
    include: { job: true },
  });
  if (!application) redirect('/employer/applications?error=Application%20not%20found');

  await prisma.$transaction([
    prisma.application.update({ where: { id }, data: { status } }),
    prisma.applicationEvent.create({ data: { applicationId: id, status, note: note || null, actorId: user.id } }),
  ]);
  await notify({
    userId: application.userId,
    type: 'APPLICATION',
    title: `Application update: ${application.job.title}`,
    body: `Your application moved to ${status.toLowerCase().replace('_', ' ')}.${note ? ` ${note}` : ''}`,
    href: `/dashboard/applications/${id}`,
    email: true,
  });
  await audit({ actorId: user.id, action: 'application.stage', entity: 'Application', entityId: id, meta: { status } });
  redirect(`/employer/applications/${id}?message=Stage%20updated`);
}

export async function scheduleInterviewAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const membership = await membershipFor(user.id);
  if (!membership) redirect('/employer/onboarding');
  const applicationId = String(formData.get('applicationId') ?? '');
  const when = String(formData.get('scheduledAt') ?? '');
  const mode = String(formData.get('mode') ?? 'ONLINE');
  const location = String(formData.get('location') ?? '').slice(0, 300);
  const notes = String(formData.get('notes') ?? '').slice(0, 1000);

  const application = await prisma.application.findFirst({ where: { id: applicationId, job: { companyId: membership.companyId } }, include: { job: true } });
  if (!application) redirect('/employer/applications?error=Application%20not%20found');
  const date = new Date(when);
  if (Number.isNaN(date.getTime())) redirect(`/employer/applications/${applicationId}?error=Pick%20a%20valid%20date`);

  await prisma.interview.create({
    data: { applicationId, ownerId: user.id, scheduledAt: date, mode, location: location || null, notes: notes || null },
  });
  await prisma.application.update({ where: { id: applicationId }, data: { status: 'INTERVIEW' } });
  await prisma.applicationEvent.create({ data: { applicationId, status: 'INTERVIEW', note: `Interview scheduled for ${date.toISOString()}`, actorId: user.id } });
  await notify({
    userId: application.userId,
    type: 'INTERVIEW',
    title: `Interview scheduled: ${application.job.title}`,
    body: `${date.toLocaleString()} · ${mode.toLowerCase()}${location ? ` · ${location}` : ''}`,
    href: `/dashboard/applications/${applicationId}`,
    email: true,
  });
  await audit({ actorId: user.id, action: 'interview.create', entity: 'Application', entityId: applicationId });
  redirect(`/employer/applications/${applicationId}?message=Interview%20scheduled`);
}
