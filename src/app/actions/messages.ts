'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { notify } from '@/lib/notify';
import { audit } from '@/lib/audit';

export async function sendApplicationMessageAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const applicationId = String(formData.get('applicationId') ?? '');
  const body = String(formData.get('body') ?? '').trim().slice(0, 4000);
  const back = String(formData.get('back') ?? `/dashboard/applications/${applicationId}`);
  if (!body) redirect(`${back}?error=Write%20a%20message%20first`);

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: { include: { company: { include: { members: true } } } }, user: true },
  });
  if (!application) redirect('/dashboard/applications?error=Application%20not%20found');

  const isCandidate = application.userId === user.id;
  const isEmployer = application.job.company.members.some((m) => m.userId === user.id);
  if (!isCandidate && !isEmployer && user.role !== 'ADMIN') redirect('/dashboard?error=Not%20authorised');

  const recipientId = isCandidate ? application.job.company.members[0]?.userId : application.userId;
  if (!recipientId) redirect(`${back}?error=No%20recipient%20for%20this%20message`);

  await prisma.message.create({ data: { applicationId, senderId: user.id, recipientId, body } });
  await notify({
    userId: recipientId,
    type: 'MESSAGE',
    title: `New message about ${application.job.title}`,
    body: body.slice(0, 160),
    href: isCandidate ? `/employer/applications/${applicationId}` : `/dashboard/applications/${applicationId}`,
    email: true,
  });
  await audit({ actorId: user.id, action: 'message.send', entity: 'Application', entityId: applicationId });
  redirect(back);
}
