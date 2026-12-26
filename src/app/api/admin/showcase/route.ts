import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { revalidateShowcasePages } from '@/lib/showcase/cache';
import { createAdminReference, listAdminReferences } from '@/lib/showcase/store';
import { adminCreateReferenceSchema, computeAdminSummary } from '@/lib/showcase/validation';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET() {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const records = await listAdminReferences();
  const summary = computeAdminSummary(records);
  return NextResponse.json({ records, summary }, { status: 200, headers: PRIVATE_HEADERS });
}

export async function POST(req: NextRequest) {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminCreateReferenceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed.' },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }

  try {
    const data = parsed.data;
    const created = await createAdminReference({
      companyName: data.companyName,
      publicCustomerUrl: data.publicCustomerUrl,
      slug: data.slug,
      integrationType: data.integrationType,
      countryCode: data.countryCode ?? null,
      companyLogo: data.companyLogo ?? null,
      previewImage: data.previewImage ?? null,
      publicDescription: data.publicDescription,
      localizedDescriptions: data.localizedDescriptions || {},
      enabledPublicFeatures: data.enabledPublicFeatures,
      isPublished: data.isPublished,
      isFeatured: data.isFeatured,
      isInternalProject: data.isInternalProject,
      isTestEnvironment: data.isTestEnvironment,
      publicationApproved: data.publicationApproved,
      businessRelationshipConfirmed: data.businessRelationshipConfirmed,
      publicInfoApproved: data.publicInfoApproved,
      logoApproved: data.logoApproved,
      screenshotApproved: data.screenshotApproved,
      domainVerified: data.domainVerified,
      domainStatus: data.domainStatus,
      displayOrder: data.displayOrder,
      caseStudySlug: data.caseStudySlug ?? null,
      isSponsored: data.isSponsored,
      source: 'admin_manual',
      reviewNote: data.reviewNote ?? null,
    });
    revalidateShowcasePages();
    return NextResponse.json({ record: created }, { status: 201, headers: PRIVATE_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create reference.' },
      { status: 409, headers: PRIVATE_HEADERS }
    );
  }
}
