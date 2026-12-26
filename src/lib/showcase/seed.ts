import crypto from 'crypto';
import type { ShowcaseReferenceRecord } from './types';
import { normalizePublicUrl, slugifyCompanyName } from './validation';

export interface CandidateSeedInput {
  order: number;
  companyName: string;
  publicCustomerUrl: string;
  isInternalProject?: boolean;
  isTestEnvironment?: boolean;
  reviewNote?: string | null;
}

/**
 * Initial Candidate Reference Records (server-side internal governance queue).
 *
 * CRITICAL PRIVACY GUARANTEE:
 * - ALL records import strictly with publicationMode = 'PRIVATE',
 *   integrationType = 'UNCLASSIFIED', isPublished = false,
 *   publicationApproved = false, namedPublicationApproved = false,
 *   companyOwnershipVerified = false, domainVerified = false.
 * - Independent customers are NEVER publicly identified by default.
 */
export const INITIAL_CANDIDATE_REFERENCES: readonly CandidateSeedInput[] = [
  { order: 1, companyName: 'VI TRONIC car-software', publicCustomerUrl: 'https://portal.vitronic.software' },
  { order: 2, companyName: 'Money Tuning', publicCustomerUrl: 'https://moneytuningperformance.com' },
  { order: 3, companyName: 'JBZ PERFORMANCE', publicCustomerUrl: 'https://portal.jbztuningfiles.com' },
  { order: 4, companyName: 'AH MARTIN', publicCustomerUrl: 'https://22.ah.com' },
  {
    order: 5,
    companyName: 'AK',
    publicCustomerUrl: 'https://test.aktuning.com',
    isTestEnvironment: true,
    reviewNote: 'Test subdomain flagged as test environment; keep PRIVATE and unpublished.',
  },
  { order: 6, companyName: 'ZRPM', publicCustomerUrl: 'https://zrpm.com' },
  { order: 7, companyName: 'ecuspeed', publicCustomerUrl: 'https://portal.ecuspeed.it' },
  { order: 8, companyName: 'Chipfiles24.de', publicCustomerUrl: 'https://portal.chipfiles24.de' },
  { order: 9, companyName: 'Tune2GO', publicCustomerUrl: 'https://portal.tune2go.nl' },
  { order: 10, companyName: 'Performance Tech', publicCustomerUrl: 'https://portal.performancetech.com.au' },
  { order: 11, companyName: 'TuneX Automotive', publicCustomerUrl: 'https://portal.tunex.uk' },
  { order: 12, companyName: 'AC Car Solutions', publicCustomerUrl: 'https://remap.actuningfiles.com' },
  { order: 13, companyName: 'MECAPRATIQUE', publicCustomerUrl: 'https://portal.mecapratique.com' },
  { order: 14, companyName: 'PRDtuning', publicCustomerUrl: 'https://portal.prdtuning.com' },
  { order: 15, companyName: 'ks-tuning', publicCustomerUrl: 'https://portal.k-s-tuning.at' },
  { order: 16, companyName: 'ECUFILE.EU', publicCustomerUrl: 'https://portal.ecufile.eu' },
  { order: 17, companyName: 'VmCoding', publicCustomerUrl: 'https://portal.vmcoding-files.online' },
  { order: 18, companyName: 'NS-Performance', publicCustomerUrl: 'https://tuning.burkhardt-alsdorf.de' },
  { order: 19, companyName: 'Flashwerk', publicCustomerUrl: 'https://portal.flashwerk.eu' },
  { order: 20, companyName: 'BoostSchmiede', publicCustomerUrl: 'https://portal.boostschmiede.de' },
  { order: 21, companyName: 'CHIPupdate Tuning GmbH', publicCustomerUrl: 'https://portal.chiptuning24.at' },
  { order: 22, companyName: 'ecubit', publicCustomerUrl: 'https://portal.ecubit.net' },
  { order: 23, companyName: 'ASCONET', publicCustomerUrl: 'https://portal.asconet.pl' },
  { order: 24, companyName: 'Deepflash', publicCustomerUrl: 'https://fileservice.deepflash.de' },
  { order: 25, companyName: '12chiptuning', publicCustomerUrl: 'https://portal.12chiptuning.de' },
  { order: 26, companyName: 'ECUREMAPS', publicCustomerUrl: 'https://portal.ecuremaps.eu' },
  { order: 27, companyName: 'KH INNOVATEC', publicCustomerUrl: 'https://fileservice.khinnovatec.de' },
  { order: 28, companyName: 'Performancefrankfurt', publicCustomerUrl: 'https://portal.performancefrankfurt.de' },
  { order: 29, companyName: 'Tunerfiles', publicCustomerUrl: 'https://customer.tunerfiles.eu' },
  {
    order: 30,
    companyName: 'Tuner Portal',
    publicCustomerUrl: 'https://customer.tunerportal.com',
    isInternalProject: true,
    reviewNote: 'Candidate company-owned demonstration project. Confirm ownership before OWN_PROJECT display.',
  },
  {
    order: 31,
    companyName: 'ECULAB.AI',
    publicCustomerUrl: 'https://eculab.ai',
    reviewNote: 'Confirm ownership/integration model before public display.',
  },
  {
    order: 32,
    companyName: 'FileDatabase.eu',
    publicCustomerUrl: 'https://filedatabase.eu',
    reviewNote: 'Confirm ownership/integration model before public display.',
  },
];

function deterministicId(normalizedUrl: string): string {
  return 'ref_' + crypto.createHash('sha256').update(normalizedUrl).digest('hex').slice(0, 16);
}

export function buildCandidateRecord(
  candidate: CandidateSeedInput,
  nowIso = new Date().toISOString()
): ShowcaseReferenceRecord {
  const normalizedUrl = normalizePublicUrl(candidate.publicCustomerUrl);
  const isInternal = Boolean(candidate.isInternalProject);
  const isTest = Boolean(candidate.isTestEnvironment);
  return {
    id: deterministicId(normalizedUrl),
    companyName: candidate.companyName,
    publicCustomerUrl: normalizedUrl,
    slug: slugifyCompanyName(candidate.companyName),
    integrationType: 'UNCLASSIFIED',
    publicationMode: 'PRIVATE',
    countryCode: null,
    companyLogo: null,
    previewImage: null,
    publicDescription: '',
    localizedDescriptions: {},
    enabledPublicFeatures: [],
    anonymousBusinessCategory: 'performance_tuning_company',
    anonymousRegion: 'International',
    anonymousDescription: '',
    anonymousLocalizedDescriptions: {},
    anonymousPreviewImage: '/screenshots/customer-dashboard.png',
    allowCategoryDisplay: true,
    allowFeaturesDisplay: true,
    allowRegionDisplay: true,
    verifiedUserSizeRange: null,
    allowSizeRangeDisplay: false,
    includeInAggregateStats: !isInternal && !isTest,
    isPublished: false,
    isFeatured: false,
    isInternalProject: isInternal,
    isTestEnvironment: isTest,
    publicationApproved: false,
    publicationApprovedAt: null,
    namedPublicationApproved: false,
    namedPublicationApprovedAt: null,
    companyOwnershipVerified: false,
    ownProjectBadge: 'TECHNOLOGY_SHOWCASE',
    officialActiveUsers: null,
    approvalReviewStatus: 'PENDING_REVIEW',
    lastPrivacyReview: null,
    publicationRevokedAt: null,
    businessRelationshipConfirmed: false,
    publicInfoApproved: false,
    logoApproved: false,
    screenshotApproved: false,
    domainVerified: false,
    domainStatus: 'PENDING_REVIEW',
    lastDomainCheck: null,
    lastDomainHttpStatus: null,
    lastDomainNote: null,
    displayOrder: candidate.order * 10,
    caseStudySlug: candidate.companyName === 'ECUFILE.EU' ? 'ecufile' : null,
    isSponsored: false,
    source: 'initial_import',
    reviewNote: candidate.reviewNote ?? null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

/**
 * Idempotent merge: adds any missing candidate records from the 32-record seed
 * without creating duplicates or overwriting manually reviewed classifications.
 */
export function mergeSeedCandidates(
  existing: ShowcaseReferenceRecord[],
  nowIso = new Date().toISOString()
): { records: ShowcaseReferenceRecord[]; addedCount: number; skippedCount: number } {
  const byUrl = new Set(existing.map((r) => normalizePublicUrl(r.publicCustomerUrl)));
  const bySlug = new Set(existing.map((r) => r.slug.toLowerCase()));
  const merged = [...existing];

  let addedCount = 0;
  let skippedCount = 0;

  for (const candidate of INITIAL_CANDIDATE_REFERENCES) {
    const normalized = normalizePublicUrl(candidate.publicCustomerUrl);
    const slug = slugifyCompanyName(candidate.companyName);
    if (byUrl.has(normalized) || bySlug.has(slug)) {
      skippedCount += 1;
      continue;
    }
    const rec = buildCandidateRecord(candidate, nowIso);
    merged.push(rec);
    byUrl.add(normalized);
    bySlug.add(slug);
    addedCount += 1;
  }

  return { records: merged, addedCount, skippedCount };
}
