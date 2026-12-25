import { NextRequest, NextResponse } from 'next/server';
import {
  ANTI_AI_HEADERS,
  isSameOriginRequest,
  normalizeHost,
  verifyDynoToken,
} from '@/lib/dynoGuard';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const host = normalizeHost(req.headers.get('x-forwarded-host') || req.headers.get('host'));
  const token = req.headers.get('x-tp-dyno-token');
  const exp = req.headers.get('x-tp-dyno-exp');

  if (!isSameOriginRequest(req) || !verifyDynoToken(token, exp, host)) {
    return NextResponse.json(
      { ok: false, message: 'Unauthorized request.' },
      { status: 403, headers: ANTI_AI_HEADERS }
    );
  }

  const body = await req.json().catch(() => null);
  if (!body || !body.name || !body.email) {
    return NextResponse.json(
      { ok: false, message: 'Please enter your name and a valid email address.' },
      { status: 400, headers: ANTI_AI_HEADERS }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      message:
        'Demo-Anfrage erfolgreich getestet! In deinem eigenen TunerPortal gehen Kundenanfragen direkt an dein Portal-Postfach & WhatsApp.',
    },
    { status: 200, headers: ANTI_AI_HEADERS }
  );
}
