'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getAccount } from '@/lib/account';
import { cvFromProfile, readProfile } from '@/lib/profile';
import { normaliseCv } from '@/lib/cv';
import { audit } from '@/lib/audit';

export async function createCvFromProfileAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const account = await getAccount(user);
  if (account.cvLeft <= 0) {
    redirect('/dashboard/cv?error=' + encodeURIComponent(`Your ${account.plan.name} plan allows ${account.plan.cvLimit} saved CVs.`));
  }
  const [profileRow, skills, count] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.userSkill.findMany({ where: { userId: user.id }, include: { skill: true } }),
    prisma.cv.count({ where: { userId: user.id } }),
  ]);
  const data = cvFromProfile(user, readProfile(profileRow), skills.map((s) => s.skill.name));
  const title = String(formData.get('title') ?? '').trim() || `CV ${count + 1}`;
  const template = ['modern', 'classic', 'compact'].includes(String(formData.get('template'))) ? String(formData.get('template')) : 'modern';
  const cv = await prisma.cv.create({
    data: { userId: user.id, title: title.slice(0, 120), template, dataJson: JSON.stringify(data), isDefault: count === 0 },
  });
  await audit({ actorId: user.id, action: 'cv.create', entity: 'Cv', entityId: cv.id, meta: { fromProfile: true } });
  redirect(`/dashboard/cv/${cv.id}`);
}

export async function deleteCvAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = String(formData.get('id') ?? '');
  const cv = await prisma.cv.findFirst({ where: { id, userId: user.id } });
  if (!cv) redirect('/dashboard/cv?error=CV%20not%20found');
  await prisma.cv.delete({ where: { id: cv.id } });
  await audit({ actorId: user.id, action: 'cv.delete', entity: 'Cv', entityId: cv.id });
  redirect('/dashboard/cv?message=CV%20deleted');
}

export async function duplicateCvAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const account = await getAccount(user);
  const id = String(formData.get('id') ?? '');
  const cv = await prisma.cv.findFirst({ where: { id, userId: user.id } });
  if (!cv) redirect('/dashboard/cv?error=CV%20not%20found');
  if (account.cvLeft <= 0) {
    redirect('/dashboard/cv?error=' + encodeURIComponent(`Your ${account.plan.name} plan allows ${account.plan.cvLimit} saved CVs.`));
  }
  const copy = await prisma.cv.create({
    data: {
      userId: user.id,
      title: `${cv.title} (copy)`.slice(0, 120),
      template: cv.template,
      accent: cv.accent,
      dataJson: JSON.stringify(normaliseCv(JSON.parse(cv.dataJson))),
    },
  });
  await audit({ actorId: user.id, action: 'cv.duplicate', entity: 'Cv', entityId: copy.id, meta: { from: cv.id } });
  redirect(`/dashboard/cv/${copy.id}`);
}

export async function setDefaultCvAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = String(formData.get('id') ?? '');
  const cv = await prisma.cv.findFirst({ where: { id, userId: user.id } });
  if (!cv) redirect('/dashboard/cv?error=CV%20not%20found');
  await prisma.$transaction([
    prisma.cv.updateMany({ where: { userId: user.id }, data: { isDefault: false } }),
    prisma.cv.update({ where: { id: cv.id }, data: { isDefault: true } }),
  ]);
  redirect('/dashboard/cv?message=Default%20CV%20updated');
}
