import { NextResponse } from 'next/server';
import { getAiStatus } from '@/lib/ai';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  const status = await getAiStatus();
  return NextResponse.json(status, { headers: { 'Cache-Control': 'no-store' } });
}
