import { NextResponse } from 'next/server';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { importInitialCandidates } from '@/lib/showcase/store';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function POST() {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const result = await importInitialCandidates();
  return NextResponse.json(result, { status: 200, headers: PRIVATE_HEADERS });
}
