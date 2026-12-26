import { NextRequest, NextResponse } from 'next/server';
import { DYNO_HEADERS, isSameOriginRequest, normalizeHost, signDynoToken } from '@/lib/dynoGuard';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: DYNO_HEADERS });
  }

  const host = normalizeHost(req.headers.get('x-forwarded-host') || req.headers.get('host'));
  const signed = signDynoToken(host, 1800);
  return NextResponse.json({ token: signed.token, exp: signed.exp }, { status: 200, headers: DYNO_HEADERS });
}
