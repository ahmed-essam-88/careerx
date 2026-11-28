import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { assertSameOrigin, jsonError } from '@/lib/http';
import { normaliseCv } from '@/lib/cv';
import { getAccount } from '@/lib/account';
import { audit } from '@/lib/audit';

export async function POST(request: Request) {
  const blocked = assertSameOrigin(request);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return jsonError('Sign in required', 401);

  const body = (await request.json().catch(() => null)) as { id?: string; title?: string; template?: string; accent?: string; data?: unknown } | null;
  if (!body) return jsonError('Invalid JSON body');

  const data = normaliseCv(body.data);
  if (!data.fullName.trim()) return jsonError('Your CV needs a full name');

  const account = await getAccount(user);
  const title = (body.title ?? 'My CV').toString().slice(0, 120);
  const template = ['modern', 'classic', 'compact'].includes(String(body.template)) ? String(body.template) : 'modern';
  const accent = /^#[0-9a-fA-F]{6}$/.test(String(body.accent)) ? String(body.accent) : '#2442d8';

  if (body.id) {
    const existing = await prisma.cv.findFirst({ where: { id: body.id, userId: user.id } });
    if (!existing) return jsonError('CV not found', 404);
    const updated = await prisma.cv.update({
      where: { id: existing.id },
      data: { title, template, accent, dataJson: JSON.stringify(data) },
    });
    await audit({ actorId: user.id, action: 'cv.update', entity: 'Cv', entityId: updated.id });
    return NextResponse.json({ ok: true, id: updated.id });
  }

  if (account.cvLeft <= 0) {
    return jsonError(`Your ${account.plan.name} plan allows ${account.plan.cvLimit} saved CVs. Delete one or upgrade.`, 402);
  }

  const created = await prisma.cv.create({
    data: { userId: user.id, title, template, accent, dataJson: JSON.stringify(data) },
  });
  await audit({ actorId: user.id, action: 'cv.create', entity: 'Cv', entityId: created.id });
  return NextResponse.json({ ok: true, id: created.id });
}
