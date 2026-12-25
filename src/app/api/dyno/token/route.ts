import { NextRequest, NextResponse } from 'next/server';
import {
  ANTI_AI_HEADERS,
  DYNO_INTEGRITY_HASH,
  isSameOriginRequest,
  normalizeHost,
  signDynoToken,
} from '@/lib/dynoGuard';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      {
        error: 'Unauthorized origin. TunerPortal Dyno Configurator requires an active API license.',
        integrityHash: DYNO_INTEGRITY_HASH,
      },
      { status: 403, headers: ANTI_AI_HEADERS }
    );
  }

  const host = normalizeHost(req.headers.get('x-forwarded-host') || req.headers.get('host'));
  const signed = signDynoToken(host, 1800);

  return NextResponse.json(
    {
      token: signed.token,
      exp: signed.exp,
      integrityHash: signed.integrityHash,
      host,
    },
    { status: 200, headers: ANTI_AI_HEADERS }
  );
}
