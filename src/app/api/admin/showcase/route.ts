import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedShowcaseAdmin } from '@/lib/showcase/adminAuth';
import { revalidateShowcasePages } from '@/lib/showcase/cache';
import {
  createAdminReference,
  getPrivacySettings,
  listAdminReferences,
} from '@/lib/showcase/store';
import {
  adminCreateReferenceSchema,
  computeAdminSummary,
  mapCountryToBroadRegion,
} from '@/lib/showcase/validation';

export const dynamic = 'force-dynamic';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET() {
  if (!(await isAuthorizedShowcaseAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  }

  const [records, settings] = await Promise.all([listAdminReferences(), getPrivacySettings()]);
  const summary = computeAdminSummary(records);
  return NextResponse.json({ records, summary, settings }, { status: 200, headers: PRIVATE_HEADERS });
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
      publicationMode: data.publicationMode,
      countryCode: data.countryCode ?? null,
      companyLogo: data.companyLogo ?? null,
      previewImage: data.previewImage ?? null,
      publicDescription: data.publicDescription,
      localizedDescriptions: data.localizedDescriptions || {},
      enabledPublicFeatures: data.enabledPublicFeatures,
      anonymousBusinessCategory: data.anonymousBusinessCategory,
      anonymousRegion: data.anonymousRegion ?? mapCountryToBroadRegion(data.countryCode),
      anonymousDescription: data.anonymousDescription,
      anonymousLocalizedDescriptions: data.anonymousLocalizedDescriptions || {},
      anonymousPreviewImage: data.anonymousPreviewImage,
      allowCategoryDisplay: data.allowCategoryDisplay,
      allowFeaturesDisplay: data.allowFeaturesDisplay,
      allowRegionDisplay: data.allowRegionDisplay,
      verifiedUserSizeRange: data.verifiedUserSizeRange ?? null,
      allowSizeRangeDisplay: data.allowSizeRangeDisplay,
      includeInAggregateStats: data.includeInAggregateStats,
      isPublished: data.isPublished,
      isFeatured: data.isFeatured,
      isInternalProject: data.isInternalProject,
      isTestEnvironment: data.isTestEnvironment,
      publicationApproved: data.publicationApproved,
      namedPublicationApproved: data.namedPublicationApproved,
      companyOwnershipVerified: data.companyOwnershipVerified,
      ownProjectBadge: data.ownProjectBadge,
      officialActiveUsers: data.officialActiveUsers ?? null,
      approvalReviewStatus: data.approvalReviewStatus,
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
