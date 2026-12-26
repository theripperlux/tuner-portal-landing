import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { revalidateShowcasePages } from '@/lib/showcase/cache';
import { checkPublicCustomerDomain } from '@/lib/showcase/domainCheck';
import { getAdminReferenceById, updateAdminReference } from '@/lib/showcase/store';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const { id } = await context.params;
  const record = await getAdminReferenceById(id);
  if (!record) {
    return NextResponse.json({ error: 'Reference not found.' }, { status: 404, headers: PRIVATE_HEADERS });
  }

  const result = await checkPublicCustomerDomain(record.publicCustomerUrl);
  const updated = await updateAdminReference(id, {
    domainVerified: result.domainVerified,
    domainStatus: result.domainStatus,
    lastDomainCheck: result.checkedAt,
    lastDomainHttpStatus: result.httpStatus,
    lastDomainNote: result.note,
  });

  revalidateShowcasePages();
  return NextResponse.json({ record: updated, result }, { status: 200, headers: PRIVATE_HEADERS });
}
