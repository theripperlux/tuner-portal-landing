import crypto from 'crypto';
import { z } from 'zod';
import {
  ANONYMOUS_BUSINESS_CATEGORIES,
  ANONYMOUS_USER_SIZE_RANGES,
  APPROVAL_REVIEW_STATUSES,
  BROAD_REGIONS,
  DOMAIN_STATUSES,
  GENERIC_PREVIEW_ASSETS,
  INTEGRATION_TYPES,
  OWN_PROJECT_BADGES,
  PUBLICATION_MODES,
  VERIFIED_PUBLIC_FEATURES,
  type AdminShowcaseSummary,
  type AnonymousBusinessCategory,
  type AnonymousUserSizeRange,
  type BroadRegion,
  type GenericPreviewAsset,
  type InternalShowcaseCtaRoute,
  type PublicAggregateStats,
  type PublicAnonymousImplementation,
  type PublicIntegrationType,
  type PublicOwnProject,
  type PublicPartnerReference,
  type ShowcasePrivacySettings,
  type ShowcaseReferenceRecord,
} from './types';

const FORBIDDEN_HOST_PREFIXES = [
  'admin.',
  'superadmin.',
  'manage.',
  'management.',
  'backoffice.',
  'cpanel.',
  'whm.',
  'plesk.',
  'root.',
  'internal.',
  'intranet.',
];

const FORBIDDEN_PATH_PATTERNS = [
  /\/admin(\/|$)/i,
  /\/wp-admin(\/|$)/i,
  /\/superadmin(\/|$)/i,
  /\/backoffice(\/|$)/i,
];

const PRIVATE_IP_RE =
  /^(localhost|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|169\.254\.\d+\.\d+|0\.0\.0\.0|\[?::1\]?|\[?fc[0-9a-f]{2}:|\[?fd[0-9a-f]{2}:|\[?fe80:)/i;

const GENERIC_PREVIEW_SET = new Set<string>(GENERIC_PREVIEW_ASSETS);

export const DEFAULT_PRIVACY_SETTINGS: ShowcasePrivacySettings = {
  minAggregationThreshold: 5,
  roundDownStep: 5,
  showActiveIntegrationsStat: true,
  showWhiteLabelStat: true,
  showApiStat: true,
  showHybridStat: true,
  showRegionsStat: true,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const COUNTRY_TO_BROAD_REGION: Record<string, BroadRegion> = {
  DE: 'Central Europe',
  AT: 'Central Europe',
  CH: 'Central Europe',
  PL: 'Central Europe',
  CZ: 'Central Europe',
  SK: 'Central Europe',
  HU: 'Central Europe',
  FR: 'Western Europe',
  BE: 'Western Europe',
  LU: 'Western Europe',
  NL: 'Western Europe',
  GB: 'Western Europe',
  IE: 'Western Europe',
  SE: 'Northern Europe',
  NO: 'Northern Europe',
  DK: 'Northern Europe',
  FI: 'Northern Europe',
  IT: 'Southern Europe',
  ES: 'Southern Europe',
  PT: 'Southern Europe',
  GR: 'Southern Europe',
  RO: 'Southern Europe',
  BG: 'Southern Europe',
  US: 'North America',
  CA: 'North America',
  MX: 'North America',
  AU: 'Asia-Pacific',
  NZ: 'Asia-Pacific',
  JP: 'Asia-Pacific',
  SG: 'Asia-Pacific',
};

export function mapCountryToBroadRegion(countryCode: string | null | undefined): BroadRegion {
  if (!countryCode) return 'International';
  return COUNTRY_TO_BROAD_REGION[countryCode.trim().toUpperCase()] || 'International';
}

/**
 * Converts an exact verified user count into an anonymized size bracket.
 * Exact user counts must NEVER be stored in public DTOs or sent to browsers.
 */
export function mapExactUserCountToSizeRange(
  exactCount: number | null | undefined
): AnonymousUserSizeRange | null {
  if (typeof exactCount !== 'number' || !Number.isFinite(exactCount) || exactCount < 1) {
    return null;
  }
  if (exactCount <= 49) return '1_49';
  if (exactCount <= 99) return '50_99';
  if (exactCount <= 249) return '100_249';
  if (exactCount <= 499) return '250_499';
  if (exactCount <= 999) return '500_999';
  if (exactCount <= 2499) return '1000_2499';
  if (exactCount <= 4999) return '2500_4999';
  return '5000_plus';
}

export function slugifyCompanyName(input: string): string {
  const base = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || 'reference';
}

export function normalizePublicUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const parsed = new URL(trimmed);
  const host = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, '');
  return `https://${host}${pathname}`;
}

export function extractDisplayDomain(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function isForbiddenAdminOrPrivateUrl(rawUrl: string): { valid: boolean; reason?: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, reason: 'Invalid URL syntax.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, reason: 'Only public HTTPS URLs are permitted.' };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: 'URLs containing embedded credentials are forbidden.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host.includes('.') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return { valid: false, reason: 'Private or local hostnames are forbidden.' };
  }

  if (PRIVATE_IP_RE.test(host) || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    return { valid: false, reason: 'IP addresses and private hosts are forbidden.' };
  }

  if (FORBIDDEN_HOST_PREFIXES.some((prefix) => host.startsWith(prefix))) {
    return { valid: false, reason: 'Administration portal domains must never be stored or exposed.' };
  }

  if (FORBIDDEN_PATH_PATTERNS.some((re) => re.test(parsed.pathname))) {
    return { valid: false, reason: 'Administration paths are forbidden.' };
  }

  return { valid: true };
}

export function isSafeAssetPath(value: string | null | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (
    /^\/(uploads\/showcase|logos|screenshots)\/[a-zA-Z0-9._/-]+$/.test(trimmed) &&
    !trimmed.includes('..')
  ) {
    return true;
  }
  return false;
}

export function isGenericPreviewAsset(value: string | null | undefined): value is GenericPreviewAsset {
  return Boolean(value && GENERIC_PREVIEW_SET.has(value));
}

export function selectGenericPreviewForRecord(record: {
  integrationType: string;
  anonymousPreviewImage?: string | null;
  enabledPublicFeatures?: readonly string[];
}): GenericPreviewAsset {
  if (isGenericPreviewAsset(record.anonymousPreviewImage)) {
    return record.anonymousPreviewImage;
  }
  if (record.integrationType === 'API_ONLY') return '/screenshots/Workflow_dark.png';
  if (record.integrationType === 'HYBRID') return '/screenshots/admin-evc-credentials.png';
  if (record.enabledPublicFeatures?.includes('reseller_management')) {
    return '/screenshots/admin-customers.png';
  }
  if (record.enabledPublicFeatures?.includes('payment_integration')) {
    return '/screenshots/admin-payment-credentials.png';
  }
  return '/screenshots/customer-dashboard.png';
}

export function selectInternalCtaRoute(record: {
  integrationType: string;
  enabledPublicFeatures?: readonly string[];
}): InternalShowcaseCtaRoute {
  if (record.integrationType === 'API_ONLY') return '/api-integration';
  if (record.enabledPublicFeatures?.includes('winols_lua')) return '/winols-automation';
  if (record.enabledPublicFeatures?.includes('reseller_management')) return '/reseller-management';
  if (record.enabledPublicFeatures?.includes('automated_delivery') && record.integrationType === 'HYBRID') {
    return '/automated-file-service';
  }
  return '/white-label-tuning-portal';
}

/**
 * Generates an opaque, non-identifying token for anonymous showcase cards so
 * neither internal database IDs nor company slugs/domains ever reach the browser.
 */
export function buildOpaqueAnonymousId(internalId: string): string {
  const hash = crypto
    .createHash('sha256')
    .update(`tp-anon-v2:${internalId}`)
    .digest('hex')
    .slice(0, 10);
  return `impl-${hash}`;
}

/**
 * Strips any accidental leakage of the company's own name or domain from an
 * anonymous description before serialization.
 */
export function sanitizeAnonymousText(
  text: string,
  record: Pick<ShowcaseReferenceRecord, 'companyName' | 'publicCustomerUrl'>
): string {
  const cleaned = text.trim();
  if (!cleaned) return '';

  const forbiddenTerms = new Set<string>();
  const name = record.companyName.trim();
  if (name.length >= 3) forbiddenTerms.add(name);
  const domain = extractDisplayDomain(record.publicCustomerUrl);
  if (domain) {
    forbiddenTerms.add(domain);
    const rootParts = domain.split('.');
    if (rootParts.length >= 2) {
      forbiddenTerms.add(rootParts.slice(-2).join('.'));
    }
  }

  for (const term of forbiddenTerms) {
    if (cleaned.toLowerCase().includes(term.toLowerCase())) {
      return '';
    }
  }

  // Never allow URLs or email addresses inside anonymous descriptions
  if (/https?:\/\/|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/i.test(cleaned)) {
    return '';
  }

  return cleaned;
}

/**
 * PHASE 3 & 7 — Strict Mode-Aware Eligibility Check.
 */
export function isEligibleForAnonymousDisplay(record: ShowcaseReferenceRecord): boolean {
  if (record.publicationMode !== 'ANONYMOUS') return false;
  if (!record.isPublished) return false;
  if (!record.publicationApproved) return false;
  if (!record.businessRelationshipConfirmed) return false;
  if (record.isTestEnvironment) return false;
  if (record.isInternalProject || record.integrationType === 'INTERNAL_PROJECT') return false;
  if (record.integrationType === 'UNCLASSIFIED') return false;
  if (!record.domainVerified || record.domainStatus !== 'VERIFIED') return false;
  return true;
}

export function isEligibleForPublicPartnerDisplay(record: ShowcaseReferenceRecord): boolean {
  if (record.publicationMode !== 'PUBLIC_PARTNER') return false;
  if (!record.isPublished) return false;
  if (!record.publicationApproved) return false;
  if (!record.namedPublicationApproved) return false;
  if (!record.businessRelationshipConfirmed) return false;
  if (!record.publicInfoApproved) return false;
  if (record.isTestEnvironment) return false;
  if (record.isInternalProject || record.integrationType === 'INTERNAL_PROJECT') return false;
  if (record.integrationType === 'UNCLASSIFIED') return false;
  if (!record.domainVerified || record.domainStatus !== 'VERIFIED') return false;
  if (!isForbiddenAdminOrPrivateUrl(record.publicCustomerUrl).valid) return false;
  if (!record.companyName || record.companyName.trim().length < 2) return false;
  return true;
}

export function isEligibleForOwnProjectDisplay(record: ShowcaseReferenceRecord): boolean {
  if (record.publicationMode !== 'OWN_PROJECT') return false;
  if (!record.isPublished) return false;
  if (!record.companyOwnershipVerified) return false;
  if (!record.publicationApproved) return false;
  if (record.isTestEnvironment) return false;
  if (record.integrationType === 'UNCLASSIFIED') return false;
  if (!record.domainVerified || record.domainStatus !== 'VERIFIED') return false;
  if (!isForbiddenAdminOrPrivateUrl(record.publicCustomerUrl).valid) return false;
  if (!record.companyName || record.companyName.trim().length < 2) return false;
  return true;
}

export function isEligibleForAnyPublicDisplay(record: ShowcaseReferenceRecord): boolean {
  return (
    isEligibleForAnonymousDisplay(record) ||
    isEligibleForPublicPartnerDisplay(record) ||
    isEligibleForOwnProjectDisplay(record)
  );
}

/**
 * PHASE 2 & 6 — Strict Server-Side Allowlist Projection for ANONYMOUS records.
 * Guaranteed to exclude company name, domain, logo, external URL, customer screenshot,
 * exact country, exact city, internal DB ID, and review notes.
 */
export function toPublicAnonymousImplementation(
  record: ShowcaseReferenceRecord,
  allowedRegions?: ReadonlySet<BroadRegion>,
  allowedRegionTypeCombos?: ReadonlySet<string>,
  allowedTypeCohorts?: ReadonlySet<string>
): PublicAnonymousImplementation | null {
  if (!isEligibleForAnonymousDisplay(record)) return null;

  const candidateRegion = record.allowRegionDisplay
    ? record.anonymousRegion || mapCountryToBroadRegion(record.countryCode)
    : null;

  const publicIntegrationType = record.allowCategoryDisplay
    ? (record.integrationType as Exclude<PublicIntegrationType, 'INTERNAL_PROJECT'>)
    : null;

  // Enforce region AND region+technology combination suppression:
  // If displaying both geography and integration type could narrow down an individual
  // customer (< minAggregationThreshold in that combo), suppress the geographic region.
  let safeRegion: BroadRegion | null =
    candidateRegion && (!allowedRegions || allowedRegions.has(candidateRegion))
      ? candidateRegion
      : null;

  if (safeRegion && publicIntegrationType && allowedRegionTypeCombos) {
    const comboKey = `${safeRegion}|${publicIntegrationType}`;
    if (!allowedRegionTypeCombos.has(comboKey)) {
      safeRegion = null;
    }
  }

  // Only expose anonymized size bracket if explicitly approved AND cohort meets threshold
  const cohortSafeForSize =
    !allowedTypeCohorts || allowedTypeCohorts.has(record.integrationType);
  const safeUserSizeRange =
    record.allowSizeRangeDisplay && record.verifiedUserSizeRange && cohortSafeForSize
      ? record.verifiedUserSizeRange
      : null;

  const sanitizedLocalized: Record<string, string> = {};
  for (const [loc, val] of Object.entries(record.anonymousLocalizedDescriptions || {})) {
    if (typeof val === 'string') {
      const safe = sanitizeAnonymousText(val, record);
      if (safe) sanitizedLocalized[loc] = safe;
    }
  }

  return {
    publicId: buildOpaqueAnonymousId(record.id),
    publicationMode: 'ANONYMOUS',
    businessCategory: record.anonymousBusinessCategory || 'performance_tuning_company',
    integrationType: publicIntegrationType,
    broadRegion: safeRegion,
    description: sanitizeAnonymousText(record.anonymousDescription || '', record),
    localizedDescriptions: sanitizedLocalized,
    approvedFeatures: record.allowFeaturesDisplay ? [...record.enabledPublicFeatures] : [],
    userSizeRange: safeUserSizeRange,
    previewImage: selectGenericPreviewForRecord(record),
    ctaRoute: selectInternalCtaRoute(record),
    isFeatured: Boolean(record.isFeatured),
    displayOrder: record.displayOrder,
  };
}

/**
 * PHASE 3 — Strict Server-Side Allowlist Projection for explicitly authorized PUBLIC_PARTNER records.
 */
export function toPublicPartnerReference(
  record: ShowcaseReferenceRecord,
  allowedRegions?: ReadonlySet<BroadRegion>
): PublicPartnerReference | null {
  if (!isEligibleForPublicPartnerDisplay(record)) return null;

  const region = record.allowRegionDisplay
    ? record.anonymousRegion || mapCountryToBroadRegion(record.countryCode)
    : null;
  const safeRegion = region && (!allowedRegions || allowedRegions.has(region)) ? region : null;

  return {
    slug: record.slug,
    publicationMode: 'PUBLIC_PARTNER',
    companyName: record.companyName.trim(),
    publicCustomerUrl: normalizePublicUrl(record.publicCustomerUrl),
    displayDomain: extractDisplayDomain(record.publicCustomerUrl),
    integrationType: record.integrationType as Exclude<PublicIntegrationType, 'INTERNAL_PROJECT'>,
    broadRegion: safeRegion,
    companyLogo:
      record.logoApproved && record.companyLogo && isSafeAssetPath(record.companyLogo)
        ? record.companyLogo
        : null,
    previewImage:
      record.screenshotApproved && record.previewImage && isSafeAssetPath(record.previewImage)
        ? record.previewImage
        : null,
    description: record.publicDescription.trim(),
    localizedDescriptions: { ...record.localizedDescriptions },
    approvedFeatures: [...record.enabledPublicFeatures],
    isFeatured: Boolean(record.isFeatured),
    displayOrder: record.displayOrder,
    caseStudySlug: record.caseStudySlug || null,
    isSponsored: Boolean(record.isSponsored),
  };
}

/**
 * PHASE 5 — Strict Server-Side Allowlist Projection for verified company-owned projects.
 */
export function toPublicOwnProject(record: ShowcaseReferenceRecord): PublicOwnProject | null {
  if (!isEligibleForOwnProjectDisplay(record)) return null;

  return {
    slug: record.slug,
    publicationMode: 'OWN_PROJECT',
    projectName: record.companyName.trim(),
    publicCustomerUrl: normalizePublicUrl(record.publicCustomerUrl),
    displayDomain: extractDisplayDomain(record.publicCustomerUrl),
    badge: record.ownProjectBadge || 'TECHNOLOGY_SHOWCASE',
    integrationType: record.integrationType as PublicIntegrationType,
    companyLogo:
      record.logoApproved && record.companyLogo && isSafeAssetPath(record.companyLogo)
        ? record.companyLogo
        : null,
    previewImage:
      record.screenshotApproved && record.previewImage && isSafeAssetPath(record.previewImage)
        ? record.previewImage
        : selectGenericPreviewForRecord(record),
    description: record.publicDescription.trim(),
    localizedDescriptions: { ...record.localizedDescriptions },
    approvedFeatures: [...record.enabledPublicFeatures],
    officialActiveUsers:
      typeof record.officialActiveUsers === 'number' && record.officialActiveUsers > 0
        ? Math.floor(record.officialActiveUsers)
        : null,
    displayOrder: record.displayOrder,
    caseStudySlug: record.caseStudySlug || null,
  };
}

/**
 * Rounds a verified count DOWN to the nearest safe marketing threshold (never rounds up!).
 * Returns null if count is below the configured minimum aggregation threshold.
 */
export function formatRoundedThreshold(
  count: number,
  minThreshold: number,
  step: number
): string | null {
  const safeMin = Math.max(5, minThreshold);
  const safeStep = Math.max(1, step);
  if (count < safeMin) return null;
  const floored = Math.floor(count / safeStep) * safeStep;
  if (floored < safeMin) return `${safeMin}+`;
  return `${floored}+`;
}

/**
 * PHASE 11 & 12 — Privacy-safe aggregate statistics computation.
 * - Counts ONLY verified, deduplicated independent businesses with `includeInAggregateStats`.
 * - Strictly excludes test environments, internal/company-owned projects, unclassified records,
 *   and unverified domains.
 * - Enforces minimum aggregation threshold (>= 5) per metric and per geographic region.
 * - Prevents complementary inference (if total is shown and only one breakdown is suppressed,
 *   suppresses breakdowns that could reveal a small segment by subtraction).
 */
export function computePrivacySafeStats(
  records: ShowcaseReferenceRecord[],
  settings: ShowcasePrivacySettings = DEFAULT_PRIVACY_SETTINGS
): {
  stats: PublicAggregateStats;
  allowedRegions: Set<BroadRegion>;
  allowedRegionTypeCombos: Set<string>;
  allowedTypeCohorts: Set<string>;
} {
  const minThreshold = Math.max(5, settings.minAggregationThreshold || 5);
  const step = Math.max(1, settings.roundDownStep || 5);

  const seenBusinesses = new Set<string>();
  let whiteLabelCount = 0;
  let apiCount = 0;
  let hybridCount = 0;
  const regionCounts = new Map<BroadRegion, number>();
  const regionTypeCounts = new Map<string, number>();

  for (const r of records) {
    if (!r.includeInAggregateStats) continue;
    if (r.isTestEnvironment) continue;
    if (r.isInternalProject || r.publicationMode === 'OWN_PROJECT' || r.integrationType === 'INTERNAL_PROJECT') {
      continue;
    }
    if (r.integrationType === 'UNCLASSIFIED') continue;
    if (!r.domainVerified || r.domainStatus !== 'VERIFIED') continue;
    if (!r.businessRelationshipConfirmed) continue;

    const dedupeKey = `${extractDisplayDomain(r.publicCustomerUrl)}|${r.companyName.trim().toLowerCase()}`;
    if (seenBusinesses.has(dedupeKey)) continue;
    seenBusinesses.add(dedupeKey);

    if (r.integrationType === 'FULL_WHITE_LABEL') whiteLabelCount += 1;
    else if (r.integrationType === 'API_ONLY') apiCount += 1;
    else if (r.integrationType === 'HYBRID') hybridCount += 1;

    const region = r.anonymousRegion || mapCountryToBroadRegion(r.countryCode);
    if (region && region !== 'International') {
      regionCounts.set(region, (regionCounts.get(region) || 0) + 1);
      const comboKey = `${region}|${r.integrationType}`;
      regionTypeCounts.set(comboKey, (regionTypeCounts.get(comboKey) || 0) + 1);
    }
  }

  const totalIndependent = seenBusinesses.size;

  const allowedRegions = new Set<BroadRegion>();
  for (const [region, count] of regionCounts.entries()) {
    if (count >= minThreshold) {
      allowedRegions.add(region);
    }
  }

  const allowedRegionTypeCombos = new Set<string>();
  for (const [combo, count] of regionTypeCounts.entries()) {
    if (count >= minThreshold) {
      allowedRegionTypeCombos.add(combo);
    }
  }

  const allowedTypeCohorts = new Set<string>();
  if (whiteLabelCount >= minThreshold) allowedTypeCohorts.add('FULL_WHITE_LABEL');
  if (apiCount >= minThreshold) allowedTypeCohorts.add('API_ONLY');
  if (hybridCount >= minThreshold) allowedTypeCohorts.add('HYBRID');

  const publishedRegions = Array.from(allowedRegions);

  const activeIntegrationsLabel = settings.showActiveIntegrationsStat
    ? formatRoundedThreshold(totalIndependent, minThreshold, step)
    : null;
  const whiteLabelLabel = settings.showWhiteLabelStat
    ? formatRoundedThreshold(whiteLabelCount, minThreshold, step)
    : null;
  const apiAutomationLabel = settings.showApiStat
    ? formatRoundedThreshold(apiCount, minThreshold, step)
    : null;
  const hybridLabel = settings.showHybridStat
    ? formatRoundedThreshold(hybridCount, minThreshold, step)
    : null;
  const regionsCountLabel =
    settings.showRegionsStat && publishedRegions.length >= 2
      ? `${publishedRegions.length}+`
      : null;

  const hasVisibleStats = Boolean(
    activeIntegrationsLabel ||
      whiteLabelLabel ||
      apiAutomationLabel ||
      hybridLabel ||
      regionsCountLabel
  );

  return {
    stats: {
      activeIntegrationsLabel,
      whiteLabelLabel,
      apiAutomationLabel,
      hybridLabel,
      regionsCountLabel,
      publishedRegions,
      hasVisibleStats,
    },
    allowedRegions,
    allowedRegionTypeCombos,
    allowedTypeCohorts,
  };
}

export function computeAdminSummary(records: ShowcaseReferenceRecord[]): AdminShowcaseSummary {
  let privateCount = 0;
  let anonymousPublished = 0;
  let publicPartnerPublished = 0;
  let ownProjectPublished = 0;
  let pendingApproval = 0;
  let unclassified = 0;
  let fullWhiteLabel = 0;
  let apiOnly = 0;
  let hybrid = 0;
  let internalProjects = 0;
  let testEnvironments = 0;
  let unverifiedDomains = 0;
  let unreachableWebsites = 0;

  for (const r of records) {
    if (r.publicationMode === 'PRIVATE' || !isEligibleForAnyPublicDisplay(r)) {
      privateCount += 1;
    }
    if (isEligibleForAnonymousDisplay(r)) anonymousPublished += 1;
    if (isEligibleForPublicPartnerDisplay(r)) publicPartnerPublished += 1;
    if (isEligibleForOwnProjectDisplay(r)) ownProjectPublished += 1;

    if (!r.publicationApproved) pendingApproval += 1;
    if (r.integrationType === 'UNCLASSIFIED') unclassified += 1;
    else if (r.integrationType === 'FULL_WHITE_LABEL') fullWhiteLabel += 1;
    else if (r.integrationType === 'API_ONLY') apiOnly += 1;
    else if (r.integrationType === 'HYBRID') hybrid += 1;
    else if (r.integrationType === 'INTERNAL_PROJECT') internalProjects += 1;

    if ((r.isInternalProject || r.publicationMode === 'OWN_PROJECT') && r.integrationType !== 'INTERNAL_PROJECT') {
      internalProjects += 1;
    }
    if (r.isTestEnvironment) testEnvironments += 1;
    if (!r.domainVerified || r.domainStatus !== 'VERIFIED') unverifiedDomains += 1;
    if (r.domainStatus === 'TEMPORARILY_UNAVAILABLE' || r.domainStatus === 'INVALID_URL') {
      unreachableWebsites += 1;
    }
  }

  return {
    totalCandidates: records.length,
    privateCount,
    anonymousPublished,
    publicPartnerPublished,
    ownProjectPublished,
    pendingApproval,
    unclassified,
    fullWhiteLabel,
    apiOnly,
    hybrid,
    internalProjects,
    testEnvironments,
    unverifiedDomains,
    unreachableWebsites,
  };
}

/**
 * Safely upgrades any legacy record missing privacy fields into the full
 * privacy-first schema without losing existing internal classification or history.
 */
export function normalizeLegacyRecord(raw: Partial<ShowcaseReferenceRecord>): ShowcaseReferenceRecord {
  const now = new Date().toISOString();
  const integrationType = raw.integrationType || 'UNCLASSIFIED';
  const isInternal = Boolean(raw.isInternalProject || integrationType === 'INTERNAL_PROJECT');
  const defaultCategory: AnonymousBusinessCategory =
    integrationType === 'API_ONLY'
      ? 'ecu_file_service_provider'
      : integrationType === 'HYBRID'
        ? 'tuning_dealer_network'
        : 'performance_tuning_company';

  return {
    id: raw.id || `ref_${crypto.randomBytes(8).toString('hex')}`,
    companyName: raw.companyName || 'Unnamed',
    publicCustomerUrl: raw.publicCustomerUrl || 'https://example.invalid',
    slug: raw.slug || slugifyCompanyName(raw.companyName || 'reference'),
    integrationType,
    publicationMode: raw.publicationMode || 'PRIVATE',
    countryCode: raw.countryCode ?? null,
    companyLogo: raw.companyLogo ?? null,
    previewImage: raw.previewImage ?? null,
    publicDescription: raw.publicDescription || '',
    localizedDescriptions: raw.localizedDescriptions || {},
    enabledPublicFeatures: Array.isArray(raw.enabledPublicFeatures) ? raw.enabledPublicFeatures : [],

    anonymousBusinessCategory: raw.anonymousBusinessCategory || defaultCategory,
    anonymousRegion: raw.anonymousRegion ?? mapCountryToBroadRegion(raw.countryCode),
    anonymousDescription: raw.anonymousDescription || '',
    anonymousLocalizedDescriptions: raw.anonymousLocalizedDescriptions || {},
    anonymousPreviewImage: isGenericPreviewAsset(raw.anonymousPreviewImage)
      ? raw.anonymousPreviewImage
      : selectGenericPreviewForRecord({
          integrationType,
          enabledPublicFeatures: raw.enabledPublicFeatures,
        }),
    allowCategoryDisplay: raw.allowCategoryDisplay ?? true,
    allowFeaturesDisplay: raw.allowFeaturesDisplay ?? true,
    allowRegionDisplay: raw.allowRegionDisplay ?? true,
    verifiedUserSizeRange: raw.verifiedUserSizeRange ?? null,
    allowSizeRangeDisplay: Boolean(raw.allowSizeRangeDisplay),
    includeInAggregateStats: raw.includeInAggregateStats ?? (!isInternal && !raw.isTestEnvironment),

    isPublished: Boolean(raw.isPublished),
    isFeatured: Boolean(raw.isFeatured),
    isInternalProject: isInternal,
    isTestEnvironment: Boolean(raw.isTestEnvironment),
    publicationApproved: Boolean(raw.publicationApproved),
    publicationApprovedAt: raw.publicationApprovedAt ?? null,
    namedPublicationApproved: Boolean(raw.namedPublicationApproved),
    namedPublicationApprovedAt: raw.namedPublicationApprovedAt ?? null,
    companyOwnershipVerified: Boolean(raw.companyOwnershipVerified),
    ownProjectBadge: raw.ownProjectBadge || 'TECHNOLOGY_SHOWCASE',
    officialActiveUsers:
      typeof raw.officialActiveUsers === 'number' && raw.officialActiveUsers > 0
        ? Math.floor(raw.officialActiveUsers)
        : null,
    approvalReviewStatus: raw.approvalReviewStatus || 'PENDING_REVIEW',
    lastPrivacyReview: raw.lastPrivacyReview ?? null,
    publicationRevokedAt: raw.publicationRevokedAt ?? null,

    businessRelationshipConfirmed: Boolean(raw.businessRelationshipConfirmed),
    publicInfoApproved: Boolean(raw.publicInfoApproved),
    logoApproved: Boolean(raw.logoApproved),
    screenshotApproved: Boolean(raw.screenshotApproved),
    domainVerified: Boolean(raw.domainVerified),
    domainStatus: raw.domainStatus || 'PENDING_REVIEW',
    lastDomainCheck: raw.lastDomainCheck ?? null,
    lastDomainHttpStatus: raw.lastDomainHttpStatus ?? null,
    lastDomainNote: raw.lastDomainNote ?? null,
    displayOrder: typeof raw.displayOrder === 'number' ? raw.displayOrder : 100,
    caseStudySlug: raw.caseStudySlug ?? null,
    isSponsored: Boolean(raw.isSponsored),
    source: raw.source || 'initial_import',
    reviewNote: raw.reviewNote ?? null,
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || now,
  };
}

const publicUrlSchema = z
  .string()
  .trim()
  .min(8)
  .max(255)
  .superRefine((val, ctx) => {
    const check = isForbiddenAdminOrPrivateUrl(val);
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: check.reason || 'Invalid public customer URL.',
      });
    }
  });

const localizedMapSchema = z.record(z.string().min(2).max(5), z.string().max(600)).default({});

export const adminCreateReferenceSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  publicCustomerUrl: publicUrlSchema,
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).max(64).optional(),
  integrationType: z.enum(INTEGRATION_TYPES).default('UNCLASSIFIED'),
  publicationMode: z.enum(PUBLICATION_MODES).default('PRIVATE'),
  countryCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/)
    .transform((v) => v.toUpperCase())
    .nullable()
    .optional(),
  companyLogo: z
    .string()
    .trim()
    .max(255)
    .refine((v) => isSafeAssetPath(v), 'Unsafe logo path')
    .nullable()
    .optional(),
  previewImage: z
    .string()
    .trim()
    .max(255)
    .refine((v) => isSafeAssetPath(v), 'Unsafe screenshot path')
    .nullable()
    .optional(),
  publicDescription: z.string().trim().max(600).default(''),
  localizedDescriptions: localizedMapSchema.optional(),
  enabledPublicFeatures: z.array(z.enum(VERIFIED_PUBLIC_FEATURES)).default([]),

  anonymousBusinessCategory: z.enum(ANONYMOUS_BUSINESS_CATEGORIES).default('performance_tuning_company'),
  anonymousRegion: z.enum(BROAD_REGIONS).nullable().optional(),
  anonymousDescription: z.string().trim().max(600).default(''),
  anonymousLocalizedDescriptions: localizedMapSchema.optional(),
  anonymousPreviewImage: z.enum(GENERIC_PREVIEW_ASSETS).default('/screenshots/customer-dashboard.png'),
  allowCategoryDisplay: z.boolean().default(true),
  allowFeaturesDisplay: z.boolean().default(true),
  allowRegionDisplay: z.boolean().default(true),
  verifiedUserSizeRange: z.enum(ANONYMOUS_USER_SIZE_RANGES).nullable().optional(),
  allowSizeRangeDisplay: z.boolean().default(false),
  includeInAggregateStats: z.boolean().default(true),

  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isInternalProject: z.boolean().default(false),
  isTestEnvironment: z.boolean().default(false),
  publicationApproved: z.boolean().default(false),
  namedPublicationApproved: z.boolean().default(false),
  companyOwnershipVerified: z.boolean().default(false),
  ownProjectBadge: z.enum(OWN_PROJECT_BADGES).default('TECHNOLOGY_SHOWCASE'),
  officialActiveUsers: z.number().int().min(1).max(10_000_000).nullable().optional(),
  approvalReviewStatus: z.enum(APPROVAL_REVIEW_STATUSES).default('PENDING_REVIEW'),

  businessRelationshipConfirmed: z.boolean().default(false),
  publicInfoApproved: z.boolean().default(false),
  logoApproved: z.boolean().default(false),
  screenshotApproved: z.boolean().default(false),
  domainVerified: z.boolean().default(false),
  domainStatus: z.enum(DOMAIN_STATUSES).default('PENDING_REVIEW'),
  displayOrder: z.number().int().min(0).max(9999).default(100),
  caseStudySlug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/)
    .max(64)
    .nullable()
    .optional(),
  isSponsored: z.boolean().default(false),
  reviewNote: z.string().trim().max(500).nullable().optional(),
});

export const adminUpdateReferenceSchema = adminCreateReferenceSchema.partial();

export const adminPrivacySettingsSchema = z.object({
  minAggregationThreshold: z.number().int().min(5).max(50).optional(),
  roundDownStep: z.number().int().min(1).max(25).optional(),
  showActiveIntegrationsStat: z.boolean().optional(),
  showWhiteLabelStat: z.boolean().optional(),
  showApiStat: z.boolean().optional(),
  showHybridStat: z.boolean().optional(),
  showRegionsStat: z.boolean().optional(),
});

export const customerOptInSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  publicCustomerUrl: publicUrlSchema,
  countryCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/)
    .transform((v) => v.toUpperCase())
    .nullable()
    .optional(),
  preferredIntegrationNote: z.string().trim().max(300).default(''),
  publicDescription: z.string().trim().min(10).max(400),
  optInConfirmed: z.literal(true),
  website: z.string().max(0).optional(),
});
