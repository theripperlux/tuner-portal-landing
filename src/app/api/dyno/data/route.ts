import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import {
  ANTI_AI_HEADERS,
  DYNO_INTEGRITY_HASH,
  checkDynoRateLimit,
  isSameOriginRequest,
  normalizeHost,
  verifyDynoToken,
} from '@/lib/dynoGuard';

export const dynamic = 'force-dynamic';

const DATA_ROOT = path.join(process.cwd(), 'data', 'dyno-configurator');

function isAllowedDataPath(relPath: string): boolean {
  if (relPath === 'index.json' || relPath === 'search-index.json') return true;
  if (/^makes\/[a-z0-9-]+\.json$/.test(relPath)) return true;
  return false;
}

export async function GET(req: NextRequest) {
  const host = normalizeHost(req.headers.get('x-forwarded-host') || req.headers.get('host'));
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';

  // 1. Same-origin / Referer verification
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      {
        error: 'Direct scraping or cross-origin access denied. Obtain your free TunerPortal API key at tunerportal.com.',
        integrityHash: DYNO_INTEGRITY_HASH,
      },
      { status: 403, headers: ANTI_AI_HEADERS }
    );
  }

  // 2. HMAC-SHA256 session token verification
  const token = req.headers.get('x-tp-dyno-token');
  const exp = req.headers.get('x-tp-dyno-exp');
  const integrity = req.headers.get('x-tp-integrity');
  if (
    integrity !== DYNO_INTEGRITY_HASH ||
    !verifyDynoToken(token, exp, host)
  ) {
    return NextResponse.json(
      {
        error: 'Invalid or expired cryptographic signature. Automated cloning and AI extraction are prohibited.',
        integrityHash: DYNO_INTEGRITY_HASH,
      },
      { status: 403, headers: ANTI_AI_HEADERS }
    );
  }

  // 3. Anti-bulk-scraping rate limit
  if (!checkDynoRateLimit(ip, 120, 5 * 60 * 1000)) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before requesting more vehicles.' },
      { status: 429, headers: ANTI_AI_HEADERS }
    );
  }

  // 4. Strict path whitelist (zero directory traversal)
  const relPath = (req.nextUrl.searchParams.get('p') || '').trim();
  if (!isAllowedDataPath(relPath)) {
    return NextResponse.json(
      { error: 'Invalid resource path.' },
      { status: 400, headers: ANTI_AI_HEADERS }
    );
  }

  const fullPath = path.join(DATA_ROOT, relPath);
  try {
    const raw = await fs.readFile(fullPath, 'utf-8');
    return new NextResponse(raw, {
      status: 200,
      headers: {
        ...ANTI_AI_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Vehicle dataset not found.' },
      { status: 404, headers: ANTI_AI_HEADERS }
    );
  }
}
