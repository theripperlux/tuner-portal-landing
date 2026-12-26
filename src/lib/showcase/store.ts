import 'server-only';

import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import type {
  BroadRegion,
  PublicAggregateStats,
  PublicAnonymousImplementation,
  PublicOwnProject,
  PublicPartnerReference,
  ShowcaseAuditEntry,
  ShowcasePrivacySettings,
  ShowcaseReferenceRecord,
} from './types';
import { mergeSeedCandidates } from './seed';
import {
  DEFAULT_PRIVACY_SETTINGS,
  computePrivacySafeStats,
  normalizeLegacyRecord,
  normalizePublicUrl,
  slugifyCompanyName,
  toPublicAnonymousImplementation,
  toPublicOwnProject,
  toPublicPartnerReference,
} from './validation';

const DEFAULT_DATA_FILE = path.join(process.cwd(), 'data', 'showcase', 'references.json');

export function getShowcaseStorePath(): string {
  return process.env.SHOWCASE_DATA_FILE || DEFAULT_DATA_FILE;
}

export function getShowcaseSettingsPath(): string {
  return path.join(path.dirname(getShowcaseStorePath()), 'settings.json');
}

export function getShowcaseAuditPath(): string {
  return path.join(path.dirname(getShowcaseStorePath()), 'audit.log.json');
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(/*turbopackIgnore: true*/ tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  await fs.rename(/*turbopackIgnore: true*/ tmpPath, /*turbopackIgnore: true*/ filePath);
}

async function readStoreFile(): Promise<ShowcaseReferenceRecord[]> {
  const filePath = getShowcaseStorePath();
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.map((item) => normalizeLegacyRecord(item as Partial<ShowcaseReferenceRecord>));
    }
  } catch {
    // Initialize cleanly with unpublished PRIVATE candidates on first read
  }

  const seeded = mergeSeedCandidates([]).records;
  await atomicWriteJson(filePath, seeded);
  return seeded;
}

async function writeStoreFile(records: ShowcaseReferenceRecord[]): Promise<void> {
  await atomicWriteJson(getShowcaseStorePath(), records);
}

export async function getPrivacySettings(): Promise<ShowcasePrivacySettings> {
  const filePath = getShowcaseSettingsPath();
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<ShowcasePrivacySettings>;
    return {
      ...DEFAULT_PRIVACY_SETTINGS,
      ...parsed,
      minAggregationThreshold: Math.max(5, Number(parsed.minAggregationThreshold) || 5),
      roundDownStep: Math.max(1, Number(parsed.roundDownStep) || 5),
    };
  } catch {
    return { ...DEFAULT_PRIVACY_SETTINGS };
  }
}

export async function updatePrivacySettings(
  patch: Partial<ShowcasePrivacySettings>
): Promise<ShowcasePrivacySettings> {
  const current = await getPrivacySettings();
  const next: ShowcasePrivacySettings = {
    ...current,
    ...patch,
    minAggregationThreshold: Math.max(
      5,
      Number(patch.minAggregationThreshold ?? current.minAggregationThreshold) || 5
    ),
    roundDownStep: Math.max(1, Number(patch.roundDownStep ?? current.roundDownStep) || 5),
    updatedAt: new Date().toISOString(),
  };
  await atomicWriteJson(getShowcaseSettingsPath(), next);
  await appendAuditLog({
    action: 'SETTINGS_UPDATED',
    referenceId: null,
    previousMode: null,
    nextMode: null,
    note: `Updated privacy aggregation settings (threshold=${next.minAggregationThreshold}, step=${next.roundDownStep}).`,
  });
  return next;
}

export async function appendAuditLog(
  entry: Omit<ShowcaseAuditEntry, 'id' | 'timestamp'>
): Promise<ShowcaseAuditEntry> {
  const filePath = getShowcaseAuditPath();
  let existing: ShowcaseAuditEntry[] = [];
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) existing = parsed as ShowcaseAuditEntry[];
  } catch {
    existing = [];
  }

  const full: ShowcaseAuditEntry = {
    ...entry,
    id: 'aud_' + crypto.randomBytes(6).toString('hex'),
    timestamp: new Date().toISOString(),
  };

  // Retain latest 500 internal audit events
  const updated = [full, ...existing].slice(0, 500);
  await atomicWriteJson(filePath, updated);
  return full;
}

export async function listAuditLogs(limit = 50): Promise<ShowcaseAuditEntry[]> {
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ getShowcaseAuditPath(), 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return (parsed as ShowcaseAuditEntry[]).slice(0, Math.min(200, Math.max(1, limit)));
    }
  } catch {
    // No audit log yet
  }
  return [];
}

export async function listAdminReferences(): Promise<ShowcaseReferenceRecord[]> {
  const records = await readStoreFile();
  return [...records].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.companyName.localeCompare(b.companyName)
  );
}

export async function getAdminReferenceById(id: string): Promise<ShowcaseReferenceRecord | null> {
  const records = await readStoreFile();
  return records.find((r) => r.id === id) || null;
}

export async function importInitialCandidates(): Promise<{
  addedCount: number;
  skippedCount: number;
  totalCount: number;
}> {
  const existing = await readStoreFile();
  const { records, addedCount, skippedCount } = mergeSeedCandidates(existing);
  if (addedCount > 0) {
    await writeStoreFile(records);
  }
  return { addedCount, skippedCount, totalCount: records.length };
}

export async function createAdminReference(
  input: Omit<
    ShowcaseReferenceRecord,
    | 'id'
    | 'slug'
    | 'createdAt'
    | 'updatedAt'
    | 'publicationApprovedAt'
    | 'namedPublicationApprovedAt'
    | 'lastPrivacyReview'
    | 'publicationRevokedAt'
    | 'lastDomainCheck'
    | 'lastDomainHttpStatus'
    | 'lastDomainNote'
  > & { slug?: string }
): Promise<ShowcaseReferenceRecord> {
  const records = await readStoreFile();
  const normalizedUrl = normalizePublicUrl(input.publicCustomerUrl);

  if (records.some((r) => normalizePublicUrl(r.publicCustomerUrl) === normalizedUrl)) {
    throw new Error('A reference with this public customer URL already exists.');
  }

  const baseSlug = input.slug || slugifyCompanyName(input.companyName);
  let uniqueSlug = baseSlug;
  let counter = 2;
  while (records.some((r) => r.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const now = new Date().toISOString();
  const record: ShowcaseReferenceRecord = normalizeLegacyRecord({
    ...input,
    id: 'ref_' + crypto.randomBytes(8).toString('hex'),
    publicCustomerUrl: normalizedUrl,
    slug: uniqueSlug,
    publicationApprovedAt: input.publicationApproved ? now : null,
    namedPublicationApprovedAt: input.namedPublicationApproved ? now : null,
    lastPrivacyReview: now,
    publicationRevokedAt: null,
    lastDomainCheck: null,
    lastDomainHttpStatus: null,
    lastDomainNote: null,
    createdAt: now,
    updatedAt: now,
  });

  records.push(record);
  await writeStoreFile(records);
  await appendAuditLog({
    action: 'CREATE',
    referenceId: record.id,
    previousMode: null,
    nextMode: record.publicationMode,
    note: `Created showcase reference in mode ${record.publicationMode}.`,
  });
  return record;
}

export async function updateAdminReference(
  id: string,
  patch: Partial<ShowcaseReferenceRecord>
): Promise<ShowcaseReferenceRecord | null> {
  const records = await readStoreFile();
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  const prev = records[idx];
  const now = new Date().toISOString();

  const nextUrl = patch.publicCustomerUrl
    ? normalizePublicUrl(patch.publicCustomerUrl)
    : prev.publicCustomerUrl;

  if (
    nextUrl !== prev.publicCustomerUrl &&
    records.some((r, i) => i !== idx && normalizePublicUrl(r.publicCustomerUrl) === nextUrl)
  ) {
    throw new Error('Another reference already uses this public customer URL.');
  }

  const urlChanged = nextUrl !== prev.publicCustomerUrl;
  const approvedChangedToTrue = patch.publicationApproved === true && !prev.publicationApproved;
  const approvedChangedToFalse = patch.publicationApproved === false;
  const namedChangedToTrue = patch.namedPublicationApproved === true && !prev.namedPublicationApproved;
  const namedChangedToFalse = patch.namedPublicationApproved === false;
  const nextMode = patch.publicationMode ?? prev.publicationMode;

  const updated: ShowcaseReferenceRecord = normalizeLegacyRecord({
    ...prev,
    ...patch,
    id: prev.id,
    publicCustomerUrl: nextUrl,
    domainVerified: urlChanged ? false : (patch.domainVerified ?? prev.domainVerified),
    domainStatus: urlChanged ? 'PENDING_REVIEW' : (patch.domainStatus ?? prev.domainStatus),
    publicationApprovedAt: approvedChangedToTrue
      ? now
      : approvedChangedToFalse
        ? null
        : prev.publicationApprovedAt,
    namedPublicationApprovedAt: namedChangedToTrue
      ? now
      : namedChangedToFalse
        ? null
        : prev.namedPublicationApprovedAt,
    lastPrivacyReview: now,
    publicationRevokedAt:
      nextMode === 'PRIVATE' && prev.publicationMode !== 'PRIVATE'
        ? now
        : patch.publicationRevokedAt ?? prev.publicationRevokedAt,
    updatedAt: now,
  });

  records[idx] = updated;
  await writeStoreFile(records);

  const action =
    nextMode === 'PUBLIC_PARTNER' && prev.publicationMode !== 'PUBLIC_PARTNER'
      ? 'PUBLIC_PARTNER_AUTHORIZED'
      : nextMode === 'OWN_PROJECT' && prev.publicationMode !== 'OWN_PROJECT'
        ? 'OWN_PROJECT_VERIFIED'
        : 'UPDATE';

  await appendAuditLog({
    action,
    referenceId: updated.id,
    previousMode: prev.publicationMode,
    nextMode: updated.publicationMode,
    note: `Updated record (mode: ${prev.publicationMode} -> ${updated.publicationMode}, published=${updated.isPublished}).`,
  });

  return updated;
}

/**
 * PHASE 21 — Immediate privacy revocation ("MAKE PRIVATE IMMEDIATELY").
 * Strips all public exposure immediately, preserves internal customer record,
 * and logs an internal audit event.
 */
export async function makeReferencePrivateImmediately(
  id: string
): Promise<ShowcaseReferenceRecord | null> {
  const records = await readStoreFile();
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  const prev = records[idx];
  const now = new Date().toISOString();

  const updated: ShowcaseReferenceRecord = {
    ...prev,
    publicationMode: 'PRIVATE',
    isPublished: false,
    isFeatured: false,
    namedPublicationApproved: false,
    namedPublicationApprovedAt: null,
    logoApproved: false,
    screenshotApproved: false,
    approvalReviewStatus: 'REVOKED',
    lastPrivacyReview: now,
    publicationRevokedAt: now,
    updatedAt: now,
  };

  records[idx] = updated;
  await writeStoreFile(records);
  await appendAuditLog({
    action: 'MAKE_PRIVATE_IMMEDIATELY',
    referenceId: updated.id,
    previousMode: prev.publicationMode,
    nextMode: 'PRIVATE',
    note: 'Administrator triggered immediate privacy revocation.',
  });

  return updated;
}

export async function deleteAdminReference(id: string): Promise<boolean> {
  const records = await readStoreFile();
  const target = records.find((r) => r.id === id);
  const next = records.filter((r) => r.id !== id);
  if (next.length === records.length) return false;
  await writeStoreFile(next);
  await appendAuditLog({
    action: 'DELETE',
    referenceId: id,
    previousMode: target?.publicationMode ?? null,
    nextMode: null,
    note: 'Deleted showcase reference record from governance store.',
  });
  return true;
}

/**
 * Voluntary customer showcase opt-in submission.
 * Always enters review queue strictly PRIVATE, UNCLASSIFIED & unpublished.
 */
export async function submitCustomerOptIn(input: {
  companyName: string;
  publicCustomerUrl: string;
  countryCode?: string | null;
  publicDescription: string;
  preferredIntegrationNote?: string;
}): Promise<{ id: string; alreadyQueued: boolean }> {
  const records = await readStoreFile();
  const normalizedUrl = normalizePublicUrl(input.publicCustomerUrl);
  const existing = records.find((r) => normalizePublicUrl(r.publicCustomerUrl) === normalizedUrl);
  if (existing) {
    return { id: existing.id, alreadyQueued: true };
  }

  const created = await createAdminReference({
    companyName: input.companyName,
    publicCustomerUrl: normalizedUrl,
    integrationType: 'UNCLASSIFIED',
    publicationMode: 'PRIVATE',
    countryCode: input.countryCode ?? null,
    companyLogo: null,
    previewImage: null,
    publicDescription: input.publicDescription,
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
    includeInAggregateStats: false,
    isPublished: false,
    isFeatured: false,
    isInternalProject: false,
    isTestEnvironment: false,
    publicationApproved: false,
    namedPublicationApproved: false,
    companyOwnershipVerified: false,
    ownProjectBadge: 'TECHNOLOGY_SHOWCASE',
    officialActiveUsers: null,
    approvalReviewStatus: 'PENDING_REVIEW',
    businessRelationshipConfirmed: false,
    publicInfoApproved: false,
    logoApproved: false,
    screenshotApproved: false,
    domainVerified: false,
    domainStatus: 'PENDING_REVIEW',
    displayOrder: 500,
    caseStudySlug: null,
    isSponsored: false,
    source: 'customer_opt_in',
    reviewNote: input.preferredIntegrationNote
      ? `Customer opt-in request: ${input.preferredIntegrationNote}`
      : 'Customer voluntary opt-in request awaiting administrative privacy & verification review.',
  });

  return { id: created.id, alreadyQueued: false };
}

export interface PublicShowcasePayload {
  /** Strictly non-identifying anonymous customer implementations. */
  anonymousImplementations: PublicAnonymousImplementation[];
  /** Explicitly authorized named public partners (requires namedPublicationApproved). */
  publicPartners: PublicPartnerReference[];
  /** Verified company-owned technology showcases (strictly separated from customers). */
  ownProjects: PublicOwnProject[];
  /** Featured items for homepage (strictly anonymous or explicitly approved). */
  featuredAnonymous: PublicAnonymousImplementation[];
  featuredPartners: PublicPartnerReference[];
  /** Privacy-safe threshold-enforced aggregate statistics. */
  stats: PublicAggregateStats;
  /** Broad regions meeting the minimum aggregation threshold. */
  publishedRegions: BroadRegion[];
  latestUpdatedAt: string | null;
}

/**
 * PHASE 2 — Strict Server-Side Public Payload Builder.
 * Excludes ALL confidential customer data before RSC, HTML, API, or JSON-LD serialization.
 */
export async function getPublicShowcaseData(): Promise<PublicShowcasePayload> {
  const [records, settings] = await Promise.all([listAdminReferences(), getPrivacySettings()]);
  const { stats, allowedRegions, allowedRegionTypeCombos, allowedTypeCohorts } =
    computePrivacySafeStats(records, settings);

  const anonymousImplementations: PublicAnonymousImplementation[] = [];
  const publicPartners: PublicPartnerReference[] = [];
  const ownProjects: PublicOwnProject[] = [];
  let latestUpdatedAt: string | null = null;

  for (const raw of records) {
    if (raw.publicationMode === 'ANONYMOUS') {
      const anon = toPublicAnonymousImplementation(
        raw,
        allowedRegions,
        allowedRegionTypeCombos,
        allowedTypeCohorts
      );
      if (anon) {
        anonymousImplementations.push(anon);
        if (!latestUpdatedAt || raw.updatedAt > latestUpdatedAt) latestUpdatedAt = raw.updatedAt;
      }
    } else if (raw.publicationMode === 'PUBLIC_PARTNER') {
      const partner = toPublicPartnerReference(raw, allowedRegions);
      if (partner) {
        publicPartners.push(partner);
        if (!latestUpdatedAt || raw.updatedAt > latestUpdatedAt) latestUpdatedAt = raw.updatedAt;
      }
    } else if (raw.publicationMode === 'OWN_PROJECT') {
      const own = toPublicOwnProject(raw);
      if (own) {
        ownProjects.push(own);
        if (!latestUpdatedAt || raw.updatedAt > latestUpdatedAt) latestUpdatedAt = raw.updatedAt;
      }
    }
  }

  return {
    anonymousImplementations,
    publicPartners,
    ownProjects,
    featuredAnonymous: anonymousImplementations.filter((r) => r.isFeatured).slice(0, 6),
    featuredPartners: publicPartners.filter((r) => r.isFeatured).slice(0, 6),
    stats,
    publishedRegions: stats.publishedRegions,
    latestUpdatedAt,
  };
}
