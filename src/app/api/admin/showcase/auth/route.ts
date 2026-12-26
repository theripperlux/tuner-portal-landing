import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionCookieValue,
  isAdminAuthConfigured,
  isAuthorizedShowcaseAdmin,
  verifyAdminPassphrase,
} from '@/lib/showcase/adminAuth';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET() {
  const configured = isAdminAuthConfigured();
  const authenticated = configured ? await isAuthorizedShowcaseAdmin() : false;
  return NextResponse.json({ configured, authenticated }, { status: 200, headers: PRIVATE_HEADERS });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'SHOWCASE_ADMIN_TOKEN is not configured on the server.' },
      { status: 503, headers: PRIVATE_HEADERS }
    );
  }

  const body = (await req.json().catch(() => null)) as { token?: string } | null;
  const provided = typeof body?.token === 'string' ? body.token : '';
  if (!verifyAdminPassphrase(provided)) {
    return NextResponse.json(
      { ok: false, error: 'Invalid administrator credentials.' },
      { status: 401, headers: PRIVATE_HEADERS }
    );
  }

  const session = createAdminSessionCookieValue();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: 'Failed to create session.' },
      { status: 500, headers: PRIVATE_HEADERS }
    );
  }

  const res = NextResponse.json({ ok: true }, { status: 200, headers: PRIVATE_HEADERS });
  res.cookies.set(ADMIN_SESSION_COOKIE, session.value, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: session.maxAge,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true }, { status: 200, headers: PRIVATE_HEADERS });
  res.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}
