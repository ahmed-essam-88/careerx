import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { assertSameOrigin, jsonError } from '@/lib/http';
import { saveUpload } from '@/lib/storage';
import { audit } from '@/lib/audit';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: Request) {
  const blocked = assertSameOrigin(request);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return jsonError('Sign in required', 401);

  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return jsonError('Attach a file');
  try {
    const saved = await saveUpload({ userId: user.id, file, kind: String(form.get('kind') ?? 'document') });
    await audit({ actorId: user.id, action: 'file.upload', entity: 'UploadedFile', entityId: saved.id, meta: { size: saved.size } });
    return NextResponse.json(saved);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Upload failed');
  }
}
