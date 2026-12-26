import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import {
  DYNO_HEADERS,
  checkDynoRateLimit,
  clientIp,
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
  const ip = clientIp(req);

  // 1. Same-origin / Referer verification
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: DYNO_HEADERS });
  }

  // 2. HMAC-SHA256 session token verification
  const token = req.headers.get('x-tp-dyno-token');
  const exp = req.headers.get('x-tp-dyno-exp');
  if (!verifyDynoToken(token, exp, host)) {
    return NextResponse.json(
      { error: 'Session expired. Please reload the page.' },
      { status: 403, headers: DYNO_HEADERS }
    );
  }

  // 3. Rate limit against bulk scraping
  if (!checkDynoRateLimit(ip, 120, 5 * 60 * 1000)) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before requesting more vehicles.' },
      { status: 429, headers: DYNO_HEADERS }
    );
  }

  // 4. Strict path whitelist (zero directory traversal)
  const relPath = (req.nextUrl.searchParams.get('p') || '').trim();
  if (!isAllowedDataPath(relPath)) {
    return NextResponse.json(
      { error: 'Invalid resource path.' },
      { status: 400, headers: DYNO_HEADERS }
    );
  }

  const fullPath = path.join(DATA_ROOT, relPath);
  try {
    const raw = await fs.readFile(fullPath, 'utf-8');
    return new NextResponse(raw, {
      status: 200,
      headers: {
        ...DYNO_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Vehicle dataset not found.' },
      { status: 404, headers: DYNO_HEADERS }
    );
  }
}
