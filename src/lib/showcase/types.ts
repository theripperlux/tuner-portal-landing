export const INTEGRATION_TYPES = [
  'FULL_WHITE_LABEL',
  'API_ONLY',
  'HYBRID',
  'INTERNAL_PROJECT',
  'UNCLASSIFIED',
] as const;

export type IntegrationType = (typeof INTEGRATION_TYPES)[number];
export type PublicIntegrationType = Exclude<IntegrationType, 'UNCLASSIFIED'>;

export const DOMAIN_STATUSES = [
  'VERIFIED',
  'PENDING_REVIEW',
  'TEMPORARILY_UNAVAILABLE',
  'INVALID_URL',
  'REDIRECT_REVIEW_REQUIRED',
  'PUBLICATION_DISABLED',
] as const;

export type DomainStatus = (typeof DOMAIN_STATUSES)[number];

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
  countryCode: string | null;
  companyLogo: string | null;
  previewImage: string | null;
  publicDescription: string;
  localizedDescriptions: LocalizedStringMap;
  enabledPublicFeatures: VerifiedPublicFeature[];
  isPublished: boolean;
  isFeatured: boolean;
  isInternalProject: boolean;
  isTestEnvironment: boolean;
  publicationApproved: boolean;
  publicationApprovedAt: string | null;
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
 * Strict public allowlist exposed to frontend components, public APIs, and JSON-LD.
 * Excludes internal IDs, approval timestamps, review notes, admin domains,
 * contact details, financial data, and any unpublished/test metadata.
 */
export interface PublicShowcaseReference {
  slug: string;
  companyName: string;
  publicCustomerUrl: string;
  displayDomain: string;
  integrationType: PublicIntegrationType;
  countryCode: string | null;
  companyLogo: string | null;
  previewImage: string | null;
  publicDescription: string;
  localizedDescriptions: LocalizedStringMap;
  enabledPublicFeatures: VerifiedPublicFeature[];
  isFeatured: boolean;
  isInternalProject: boolean;
  displayOrder: number;
  caseStudySlug: string | null;
  isSponsored: boolean;
}

export interface PublicShowcaseStats {
  totalIndependentBusinesses: number;
  fullWhiteLabelCount: number;
  apiOnlyCount: number;
  hybridCount: number;
  internalShowcaseCount: number;
  countriesRepresented: number;
}

export interface AdminShowcaseSummary {
  totalCandidates: number;
  approved: number;
  pendingApproval: number;
  published: number;
  unpublished: number;
  unclassified: number;
  fullWhiteLabel: number;
  apiOnly: number;
  hybrid: number;
  internalProjects: number;
  testEnvironments: number;
  unverifiedDomains: number;
  unreachableWebsites: number;
}
