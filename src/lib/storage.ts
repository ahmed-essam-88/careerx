import 'server-only';
import { mkdir, readFile, writeFile, unlink } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { prisma } from './db';

export const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB ?? 10);

const ALLOWED: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
};

const driver = () => (process.env.STORAGE_DRIVER ?? 'local').toLowerCase();

export async function saveUpload(params: { userId: string; file: File; kind?: string }) {
  const { file } = params;
  if (!file || file.size === 0) throw new Error('No file received.');
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`File is larger than ${MAX_UPLOAD_MB} MB.`);
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED[file.type] || !ALLOWED[file.type].includes(ext)) {
    throw new Error('Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, PNG, JPG.');
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const stored = `${randomUUID()}-${safeName}`;

  if (driver() === 'db') {
    const record = await prisma.uploadedFile.create({
      data: { userId: params.userId, name: file.name, mime: file.type, size: file.size, path: `db:${stored}`, kind: params.kind ?? 'document', data: bytes },
    });
    return { id: record.id, name: record.name, size: record.size, mime: record.mime };
  }

  const dir = path.resolve(process.env.STORAGE_DIR ?? './storage/uploads');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, stored), bytes);
  const record = await prisma.uploadedFile.create({
    data: { userId: params.userId, name: file.name, mime: file.type, size: file.size, path: `local:${stored}`, kind: params.kind ?? 'document' },
  });
  return { id: record.id, name: record.name, size: record.size, mime: record.mime };
}

export async function readUpload(id: string): Promise<{ bytes: Buffer; name: string; mime: string } | null> {
  const record = await prisma.uploadedFile.findUnique({ where: { id } });
  if (!record) return null;
  if (record.data) return { bytes: Buffer.from(record.data), name: record.name, mime: record.mime };
  if (record.path.startsWith('local:')) {
    const dir = path.resolve(process.env.STORAGE_DIR ?? './storage/uploads');
    try {
      const bytes = await readFile(path.join(dir, record.path.slice('local:'.length)));
      return { bytes, name: record.name, mime: record.mime };
    } catch {
      return null;
    }
  }
  return null;
}

export async function deleteUpload(id: string): Promise<void> {
  const record = await prisma.uploadedFile.findUnique({ where: { id } });
  if (!record) return;
  if (record.path.startsWith('local:')) {
    const dir = path.resolve(process.env.STORAGE_DIR ?? './storage/uploads');
    await unlink(path.join(dir, record.path.slice('local:'.length))).catch(() => {});
  }
  await prisma.uploadedFile.delete({ where: { id } }).catch(() => {});
}
