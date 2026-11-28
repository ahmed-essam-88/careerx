import 'server-only';
import { headers } from 'next/headers';
import { prisma } from './db';

export async function audit(params: {
  actorId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: Record<string, unknown>;
}): Promise<void> {
  let ip: string | null = null;
  try {
    const hdrs = await headers();
    ip = (hdrs.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || null;
  } catch {
    ip = null;
  }
  await prisma.auditLog
    .create({
      data: {
        actorId: params.actorId ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        metaJson: params.meta ? JSON.stringify(params.meta) : null,
        ip,
      },
    })
    .catch(() => {});
}
