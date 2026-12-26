import { NextResponse } from 'next/server';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { revalidateShowcasePages } from '@/lib/showcase/cache';
import { makeReferencePrivateImmediately } from '@/lib/showcase/store';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

/**
 * PHASE 21 — Immediate Privacy Revocation ("MAKE PRIVATE IMMEDIATELY").
 * Removes all public visibility, revokes named/logo/screenshot publication flags,
 * preserves internal customer data, writes an internal audit log entry,
 * and immediately invalidates public showcase/homepage/sitemap caches.
 */
export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const { id } = await context.params;
  const updated = await makeReferencePrivateImmediately(id);
  if (!updated) {
    return NextResponse.json({ error: 'Reference not found.' }, { status: 404, headers: PRIVATE_HEADERS });
  }

  revalidateShowcasePages();
  return NextResponse.json({ ok: true, record: updated }, { status: 200, headers: PRIVATE_HEADERS });
}
