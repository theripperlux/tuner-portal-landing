export const INTEGRATION_TYPES = [
  'FULL_WHITE_LABEL',
  'API_ONLY',
  'HYBRID',
  'INTERNAL_PROJECT',
  'UNCLASSIFIED',
] as const;

export type IntegrationType = (typeof INTEGRATION_TYPES)[number];
export type PublicIntegrationType = Exclude<IntegrationType, 'UNCLASSIFIED'>;

/**
 * PHASE 3 — Four Publication Privacy Modes.
 * Independent customers default strictly to PRIVATE.
 */
export const PUBLICATION_MODES = [
  'PRIVATE',
  'ANONYMOUS',
  'PUBLIC_PARTNER',
  'OWN_PROJECT',
] as const;

export type PublicationMode = (typeof PUBLICATION_MODES)[number];

export const APPROVAL_REVIEW_STATUSES = [
  'PENDING_REVIEW',
  'ANONYMOUS_APPROVED',
  'PARTNER_AUTHORIZED',
  'OWNERSHIP_VERIFIED',
  'REVOKED',
] as const;

export type ApprovalReviewStatus = (typeof APPROVAL_REVIEW_STATUSES)[number];

export const DOMAIN_STATUSES = [
  'VERIFIED',
  'PENDING_REVIEW',
  'TEMPORARILY_UNAVAILABLE',
  'INVALID_URL',
  'REDIRECT_REVIEW_REQUIRED',
  'PUBLICATION_DISABLED',
] as const;

export type DomainStatus = (typeof DOMAIN_STATUSES)[number];

/**
 * PHASE 6 — Broad non-identifying geographic regions.
 * Never expose exact cities, addresses, or identifying country+category combinations.
 */
export const BROAD_REGIONS = [
  'Western Europe',
  'Central Europe',
  'Northern Europe',
  'Southern Europe',
  'North America',
  'Asia-Pacific',
  'International',
] as const;

export type BroadRegion = (typeof BROAD_REGIONS)[number];

/**
 * Anonymized platform user size brackets.
 * Exact individual customer user counts are NEVER exposed publicly.
 */
export const ANONYMOUS_USER_SIZE_RANGES = [
  '1_49',
  '50_99',
  '100_249',
  '250_499',
  '500_999',
  '1000_2499',
  '2500_4999',
  '5000_plus',
] as const;

export type AnonymousUserSizeRange = (typeof ANONYMOUS_USER_SIZE_RANGES)[number];

/**
 * PHASE 7 — Generic non-identifying business categories for anonymous cards.
 */
export const ANONYMOUS_BUSINESS_CATEGORIES = [
  'performance_tuning_company',
  'ecu_file_service_provider',
  'tuning_dealer_network',
  'chiptuning_workshop',
  'automotive_software_platform',
] as const;

export type AnonymousBusinessCategory = (typeof ANONYMOUS_BUSINESS_CATEGORIES)[number];

/**
 * PHASE 5 — Approved public badges for verified company-owned projects.
 */
export const OWN_PROJECT_BADGES = [
  'TECHNOLOGY_SHOWCASE',
  'OFFICIAL_DEMO',
  'COMPANY_PROJECT',
  'LIVE_PLATFORM',
] as const;

export type OwnProjectBadge = (typeof OWN_PROJECT_BADGES)[number];

/**
 * PHASE 8 — Strictly TunerPortal-owned generic demonstration preview assets.
 * Never use real customer screenshots, real logos, or blurred customer pages.
 */
export const GENERIC_PREVIEW_ASSETS = [
  '/screenshots/customer-dashboard.png',
  '/screenshots/customer-new-file.png',
  '/screenshots/admin-file-services.png',
  '/screenshots/admin-customers.png',
  '/screenshots/Workflow_dark.png',
  '/screenshots/admin-payment-credentials.png',
  '/screenshots/admin-evc-credentials.png',
  '/screenshots/admin-branding.png',
] as const;

export type GenericPreviewAsset = (typeof GENERIC_PREVIEW_ASSETS)[number];

/**
 * PHASE 22 — Verified internal product routes replacing external customer links on anonymous cards.
 */
export const INTERNAL_SHOWCASE_CTA_ROUTES = [
  '/white-label-tuning-portal',
  '/api-integration',
  '/winols-automation',
  '/automated-file-service',
  '/reseller-management',
] as const;

export type InternalShowcaseCtaRoute = (typeof INTERNAL_SHOWCASE_CTA_ROUTES)[number];

export const VERIFIED_PUBLIC_FEATURES = [
  'winols_lua',
  'evc_integration',
  'automated_delivery',
  'intelligent_file_matching',
  'api_integration',
  'custom_branding',
  'reseller_management',
  'payment_integration',
  'dyno_configurator',
] as const;

export type VerifiedPublicFeature = (typeof VERIFIED_PUBLIC_FEATURES)[number];

export type LocalizedStringMap = Partial<Record<string, string>>;

/**
 * Full internal administrative record stored exclusively server-side in
 * data/showcase/references.json. NEVER serialize this type directly to public clients.
 */
export interface ShowcaseReferenceRecord {
  id: string;
  companyName: string;
  publicCustomerUrl: string;
  slug: string;
  integrationType: IntegrationType;
  /** PHASE 3 & 21 — Privacy publication mode (PRIVATE by default for all customers). */
  publicationMode: PublicationMode;
  countryCode: string | null;
  companyLogo: string | null;
  previewImage: string | null;
  publicDescription: string;
  localizedDescriptions: LocalizedStringMap;
  enabledPublicFeatures: VerifiedPublicFeature[];

  // PHASE 6, 8 & 21 — Anonymous presentation fields (strictly non-identifying)
  anonymousBusinessCategory: AnonymousBusinessCategory;
  anonymousRegion: BroadRegion | null;
  anonymousDescription: string;
  anonymousLocalizedDescriptions: LocalizedStringMap;
  anonymousPreviewImage: GenericPreviewAsset;
  allowCategoryDisplay: boolean;
  allowFeaturesDisplay: boolean;
  allowRegionDisplay: boolean;
  verifiedUserSizeRange: AnonymousUserSizeRange | null;
  allowSizeRangeDisplay: boolean;
  includeInAggregateStats: boolean;

  // PHASE 3, 5 & 21 — Strict named publication & company ownership controls
  isPublished: boolean;
  isFeatured: boolean;
  isInternalProject: boolean;
  isTestEnvironment: boolean;
  publicationApproved: boolean;
  publicationApprovedAt: string | null;
  namedPublicationApproved: boolean;
  namedPublicationApprovedAt: string | null;
  companyOwnershipVerified: boolean;
  ownProjectBadge: OwnProjectBadge;
  /** Official verified active user count ONLY for verified company-owned projects (OWN_PROJECT). */
  officialActiveUsers: number | null;
  approvalReviewStatus: ApprovalReviewStatus;
  lastPrivacyReview: string | null;
  publicationRevokedAt: string | null;

  businessRelationshipConfirmed: boolean;
  publicInfoApproved: boolean;
  logoApproved: boolean;
  screenshotApproved: boolean;
  domainVerified: boolean;
  domainStatus: DomainStatus;
  lastDomainCheck: string | null;
  lastDomainHttpStatus: number | null;
  lastDomainNote: string | null;
  displayOrder: number;
  caseStudySlug: string | null;
  isSponsored: boolean;
  source: 'initial_import' | 'admin_manual' | 'customer_opt_in';
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * PHASE 2 & 6 — Strict public allowlist for ANONYMOUS implementations.
 * Contains ZERO company names, ZERO domains, ZERO logos, ZERO external URLs,
 * ZERO exact countries/cities, and ZERO internal database IDs.
 */
export interface PublicAnonymousImplementation {
  /** Opaque non-reversible display token (NOT internal DB id or company slug). */
  publicId: string;
  publicationMode: 'ANONYMOUS';
  businessCategory: AnonymousBusinessCategory;
  integrationType: Exclude<PublicIntegrationType, 'INTERNAL_PROJECT'> | null;
  broadRegion: BroadRegion | null;
  description: string;
  localizedDescriptions: LocalizedStringMap;
  approvedFeatures: VerifiedPublicFeature[];
  /** Optional anonymized size bracket (never exact user count). Suppressed if cohort < threshold. */
  userSizeRange: AnonymousUserSizeRange | null;
  previewImage: GenericPreviewAsset;
  ctaRoute: InternalShowcaseCtaRoute;
  isFeatured: boolean;
  displayOrder: number;
}

/**
 * PHASE 3 — Strict public allowlist for explicitly authorized PUBLIC_PARTNER references.
 */
export interface PublicPartnerReference {
  slug: string;
  publicationMode: 'PUBLIC_PARTNER';
  companyName: string;
  publicCustomerUrl: string;
  displayDomain: string;
  integrationType: Exclude<PublicIntegrationType, 'INTERNAL_PROJECT'>;
  broadRegion: BroadRegion | null;
  companyLogo: string | null;
  previewImage: string | null;
  description: string;
  localizedDescriptions: LocalizedStringMap;
  approvedFeatures: VerifiedPublicFeature[];
  isFeatured: boolean;
  displayOrder: number;
  caseStudySlug: string | null;
  isSponsored: boolean;
}

/**
 * PHASE 5 — Strict public allowlist for verified OWN_PROJECT technology showcases.
 * Never counted as independent paying customers.
 */
export interface PublicOwnProject {
  slug: string;
  publicationMode: 'OWN_PROJECT';
  projectName: string;
  publicCustomerUrl: string;
  displayDomain: string;
  badge: OwnProjectBadge;
  integrationType: PublicIntegrationType;
  companyLogo: string | null;
  previewImage: string | null;
  description: string;
  localizedDescriptions: LocalizedStringMap;
  approvedFeatures: VerifiedPublicFeature[];
  officialActiveUsers: number | null;
  displayOrder: number;
  caseStudySlug: string | null;
}

/**
 * PHASE 11 & 12 — Admin-configurable privacy & aggregation controls.
 * Stored server-side in data/showcase/settings.json.
 */
export interface ShowcasePrivacySettings {
  /** Minimum independent businesses required per geographic or technology segment (default 5). */
  minAggregationThreshold: number;
  /** Rounding floor step for public marketing numbers (default 5, e.g. 8 -> "5+"). */
  roundDownStep: number;
  showActiveIntegrationsStat: boolean;
  showWhiteLabelStat: boolean;
  showApiStat: boolean;
  showHybridStat: boolean;
  showRegionsStat: boolean;
  updatedAt: string;
}

/**
 * PHASE 11 & 12 — Strictly aggregated, threshold-enforced public metrics.
 * Segments below minAggregationThreshold are suppressed (null) to prevent inference.
 */
export interface PublicAggregateStats {
  activeIntegrationsLabel: string | null;
  whiteLabelLabel: string | null;
  apiAutomationLabel: string | null;
  hybridLabel: string | null;
  regionsCountLabel: string | null;
  publishedRegions: BroadRegion[];
  hasVisibleStats: boolean;
}

/**
 * Internal-only audit trail entry. Stored in data/showcase/audit.log.json.
 * NEVER exposed to public APIs, pages, or documentation.
 */
export interface ShowcaseAuditEntry {
  id: string;
  timestamp: string;
  action:
    | 'PRIVACY_MIGRATION'
    | 'CREATE'
    | 'UPDATE'
    | 'DELETE'
    | 'MAKE_PRIVATE_IMMEDIATELY'
    | 'PUBLIC_PARTNER_AUTHORIZED'
    | 'OWN_PROJECT_VERIFIED'
    | 'DOMAIN_CHECK'
    | 'SETTINGS_UPDATED';
  referenceId: string | null;
  previousMode: PublicationMode | null;
  nextMode: PublicationMode | null;
  note: string;
}

export interface AdminShowcaseSummary {
  totalCandidates: number;
  privateCount: number;
  anonymousPublished: number;
  publicPartnerPublished: number;
  ownProjectPublished: number;
  pendingApproval: number;
  unclassified: number;
  fullWhiteLabel: number;
  apiOnly: number;
  hybrid: number;
  internalProjects: number;
  testEnvironments: number;
  unverifiedDomains: number;
  unreachableWebsites: number;
}
