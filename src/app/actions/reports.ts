'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { audit } from '@/lib/audit';

export async function reportAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const targetType = String(formData.get('targetType') ?? 'JOB');
  const targetId = String(formData.get('targetId') ?? '');
  const reason = String(formData.get('reason') ?? '').slice(0, 200);
  const details = String(formData.get('details') ?? '').slice(0, 2000);
  const back = String(formData.get('back') ?? '/dashboard');
  if (!targetId || !reason) redirect(`${back}?error=Report%20needs%20a%20reason`);

  const report = await prisma.report.create({ data: { reporterId: user.id, targetType, targetId, reason, details: details || null } });
  await audit({ actorId: user.id, action: 'report.create', entity: 'Report', entityId: report.id, meta: { targetType, targetId } });
  redirect(`${back}?message=Report%20sent%20to%20the%20administrators`);
}
