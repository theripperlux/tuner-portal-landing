import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { revalidateShowcasePages } from '@/lib/showcase/cache';
import { getPrivacySettings, updatePrivacySettings } from '@/lib/showcase/store';
import { adminPrivacySettingsSchema } from '@/lib/showcase/validation';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET() {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }
  const settings = await getPrivacySettings();
  return NextResponse.json({ settings }, { status: 200, headers: PRIVATE_HEADERS });
}

export async function PATCH(req: NextRequest) {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminPrivacySettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid privacy settings.' },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }

  const settings = await updatePrivacySettings(parsed.data);
  revalidateShowcasePages();
  return NextResponse.json({ settings }, { status: 200, headers: PRIVATE_HEADERS });
}
