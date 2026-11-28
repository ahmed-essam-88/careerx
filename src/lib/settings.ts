import 'server-only';
import { prisma } from './db';

export const DEFAULT_SETTINGS: Record<string, string> = {
  'site.name': 'CAREERX',
  'site.tagline': 'The career platform that works as hard as you do.',
  'site.supportEmail': 'support@careerx.local',
  'payments.enabled': 'true',
  'payments.currency': 'EGP',
  'payments.method': 'MANUAL_TRANSFER',
  'payments.bankName': '',
  'payments.accountName': '',
  'payments.accountNumber': '',
  'payments.iban': '',
  'payments.instructions': 'Transfer the plan amount to the account above, then paste the transfer reference below. An administrator verifies it and activates your plan, usually within one working day.',
  'payments.revenueAccount': '',
  'jobs.autoPublish': 'false',
  'jobs.requireVerification': 'true',
};

export async function getSetting(key: string): Promise<string> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? DEFAULT_SETTINGS[key] ?? '';
}

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  const map: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const row of rows) map[row.key] = row.value;
  return map;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
}
