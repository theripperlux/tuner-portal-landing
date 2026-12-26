import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { revalidateShowcasePages } from '@/lib/showcase/cache';
import { deleteAdminReference, updateAdminReference } from '@/lib/showcase/store';
import { adminUpdateReferenceSchema } from '@/lib/showcase/validation';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = adminUpdateReferenceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed.' },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }

  try {
    const updated = await updateAdminReference(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'Reference not found.' }, { status: 404, headers: PRIVATE_HEADERS });
    }
    revalidateShowcasePages();
    return NextResponse.json({ record: updated }, { status: 200, headers: PRIVATE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update reference.' },
      { status: 409, headers: PRIVATE_HEADERS }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const { id } = await context.params;
  const removed = await deleteAdminReference(id);
  if (!removed) {
    return NextResponse.json({ error: 'Reference not found.' }, { status: 404, headers: PRIVATE_HEADERS });
  }
  revalidateShowcasePages();
  return NextResponse.json({ ok: true }, { status: 200, headers: PRIVATE_HEADERS });
}
