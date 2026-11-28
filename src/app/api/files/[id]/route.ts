import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { readUpload } from '@/lib/storage';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  const { id } = await params;

  const record = await prisma.uploadedFile.findUnique({ where: { id } });
  if (!record) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (record.userId !== user.id && user.role !== 'ADMIN') {
    const shared = await prisma.application.findFirst({
      where: { documentId: record.id, job: { company: { members: { some: { userId: user.id } } } } },
      select: { id: true },
    });
    if (!shared) return NextResponse.json({ error: 'Not authorised' }, { status: 403 });
  }

  const file = await readUpload(id);
  if (!file) return NextResponse.json({ error: 'File content is missing on this server' }, { status: 410 });

  return new NextResponse(new Uint8Array(file.bytes), {
    headers: {
      'Content-Type': file.mime,
      'Content-Disposition': `inline; filename="${file.name.replace(/"/g, '')}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
