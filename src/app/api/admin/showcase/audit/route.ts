import { NextResponse } from 'next/server';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { listAuditLogs } from '@/lib/showcase/store';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

/**
 * PHASE 21 — Internal-only audit trail endpoint.
 * Strictly requires admin authorization and is never indexed or cached.
 */
export async function GET() {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }
  const entries = await listAuditLogs(100);
  return NextResponse.json({ entries }, { status: 200, headers: PRIVATE_HEADERS });
}
