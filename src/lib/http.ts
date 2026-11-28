import { NextResponse } from 'next/server';

export function assertSameOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  const host = request.headers.get('host');
  try {
    const originHost = new URL(origin).host;
    if (host && originHost !== host) {
      return NextResponse.json({ error: 'Cross-origin request rejected' }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }
  return null;
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}
