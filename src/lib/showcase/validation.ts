import { z } from 'zod';
import {
  DOMAIN_STATUSES,
  INTEGRATION_TYPES,
  VERIFIED_PUBLIC_FEATURES,
  type AdminShowcaseSummary,
  type PublicIntegrationType,
  type PublicShowcaseReference,
  type PublicShowcaseStats,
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
  if (!host.includes('.') || host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.localhost')) {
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
  // Only allow verified local assets under /uploads/showcase/, /logos/, or /screenshots/
  if (/^\/(uploads\/showcase|logos|screenshots)\/[a-zA-Z0-9._/-]+$/.test(trimmed) && !trimmed.includes('..')) {
    return true;
  }
  return false;
}

/**
 * PHASE 7 — Strict Publication Validation.
 * Every single condition must pass before a record may appear publicly.
 */
export function isEligibleForPublicDisplay(record: ShowcaseReferenceRecord): boolean {
  if (!record.publicationApproved) return false;
  if (!record.isPublished) return false;
  if (!record.businessRelationshipConfirmed) return false;
  if (!record.publicInfoApproved) return false;
  if (record.integrationType === 'UNCLASSIFIED') return false;
  if (record.isTestEnvironment) return false;
  if (!record.domainVerified || record.domainStatus !== 'VERIFIED') return false;

  const urlCheck = isForbiddenAdminOrPrivateUrl(record.publicCustomerUrl);
  if (!urlCheck.valid) return false;

  if (!record.companyName || record.companyName.trim().length < 2) return false;

  return true;
}

/**
 * Strict server-side allowlist projection.
 * Returns null if the record fails ANY publication validation rule.
 */
export function toPublicReference(record: ShowcaseReferenceRecord): PublicShowcaseReference | null {
  if (!isEligibleForPublicDisplay(record)) {
    return null;
  }

  const integrationType = record.integrationType as PublicIntegrationType;
  const isInternal = record.isInternalProject || integrationType === 'INTERNAL_PROJECT';

  return {
    slug: record.slug,
    companyName: record.companyName.trim(),
    publicCustomerUrl: normalizePublicUrl(record.publicCustomerUrl),
    displayDomain: extractDisplayDomain(record.publicCustomerUrl),
    integrationType,
    countryCode: record.countryCode ? record.countryCode.toUpperCase() : null,
    companyLogo:
      record.logoApproved && record.companyLogo && isSafeAssetPath(record.companyLogo)
        ? record.companyLogo
        : null,
    previewImage:
      record.screenshotApproved && record.previewImage && isSafeAssetPath(record.previewImage)
        ? record.previewImage
        : null,
    publicDescription: record.publicDescription.trim(),
    localizedDescriptions: { ...record.localizedDescriptions },
    enabledPublicFeatures: [...record.enabledPublicFeatures],
    isFeatured: Boolean(record.isFeatured) && !isInternal,
    isInternalProject: isInternal,
    displayOrder: record.displayOrder,
    caseStudySlug: record.caseStudySlug || null,
    isSponsored: Boolean(record.isSponsored),
  };
}

/**
 * Deduplicates independent businesses by normalized domain + company name so
 * duplicate records are never double-counted in public aggregate statistics.
 */
export function computePublicStats(records: ShowcaseReferenceRecord[]): PublicShowcaseStats {
  const seenIndependent = new Set<string>();
  const countries = new Set<string>();

  let fullWhiteLabelCount = 0;
  let apiOnlyCount = 0;
  let hybridCount = 0;
  let internalShowcaseCount = 0;

  for (const record of records) {
    const pub = toPublicReference(record);
    if (!pub) continue;

    if (pub.isInternalProject || pub.integrationType === 'INTERNAL_PROJECT') {
      internalShowcaseCount += 1;
      continue;
    }

    const dedupeKey = `${pub.displayDomain}|${pub.companyName.toLowerCase()}`;
    if (seenIndependent.has(dedupeKey)) continue;
    seenIndependent.add(dedupeKey);

    if (pub.integrationType === 'FULL_WHITE_LABEL') fullWhiteLabelCount += 1;
    else if (pub.integrationType === 'API_ONLY') apiOnlyCount += 1;
    else if (pub.integrationType === 'HYBRID') hybridCount += 1;

    if (pub.countryCode) {
      countries.add(pub.countryCode);
    }
  }

  return {
    totalIndependentBusinesses: seenIndependent.size,
    fullWhiteLabelCount,
    apiOnlyCount,
    hybridCount,
    internalShowcaseCount,
    countriesRepresented: countries.size,
  };
}

export function computeAdminSummary(records: ShowcaseReferenceRecord[]): AdminShowcaseSummary {
  let approved = 0;
  let pendingApproval = 0;
  let published = 0;
  let unpublished = 0;
  let unclassified = 0;
  let fullWhiteLabel = 0;
  let apiOnly = 0;
  let hybrid = 0;
  let internalProjects = 0;
  let testEnvironments = 0;
  let unverifiedDomains = 0;
  let unreachableWebsites = 0;

  for (const r of records) {
    if (r.publicationApproved) approved += 1;
    else pendingApproval += 1;

    if (isEligibleForPublicDisplay(r)) published += 1;
    else unpublished += 1;

    if (r.integrationType === 'UNCLASSIFIED') unclassified += 1;
    else if (r.integrationType === 'FULL_WHITE_LABEL') fullWhiteLabel += 1;
    else if (r.integrationType === 'API_ONLY') apiOnly += 1;
    else if (r.integrationType === 'HYBRID') hybrid += 1;
    else if (r.integrationType === 'INTERNAL_PROJECT') internalProjects += 1;

    if (r.isInternalProject && r.integrationType !== 'INTERNAL_PROJECT') internalProjects += 1;
    if (r.isTestEnvironment) testEnvironments += 1;
    if (!r.domainVerified || r.domainStatus !== 'VERIFIED') unverifiedDomains += 1;
    if (r.domainStatus === 'TEMPORARILY_UNAVAILABLE' || r.domainStatus === 'INVALID_URL') {
      unreachableWebsites += 1;
    }
  }

  return {
    totalCandidates: records.length,
    approved,
    pendingApproval,
    published,
    unpublished,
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
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isInternalProject: z.boolean().default(false),
  isTestEnvironment: z.boolean().default(false),
  publicationApproved: z.boolean().default(false),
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
  website: z.string().max(0).optional(), // honeypot
});
