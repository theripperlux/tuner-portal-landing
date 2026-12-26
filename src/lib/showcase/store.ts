import 'server-only';

import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import type {
  PublicShowcaseReference,
  PublicShowcaseStats,
  ShowcaseReferenceRecord,
} from './types';
import { mergeSeedCandidates } from './seed';
import {
  computePublicStats,
  normalizePublicUrl,
  slugifyCompanyName,
  toPublicReference,
} from './validation';

const DEFAULT_DATA_FILE = path.join(process.cwd(), 'data', 'showcase', 'references.json');

export function getShowcaseStorePath(): string {
  return process.env.SHOWCASE_DATA_FILE || DEFAULT_DATA_FILE;
}

async function readStoreFile(): Promise<ShowcaseReferenceRecord[]> {
  const filePath = getShowcaseStorePath();
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as ShowcaseReferenceRecord[];
    }
  } catch {
    // Initialize cleanly with the 32 unpublished candidates on first read
  }

  const seeded = mergeSeedCandidates([]).records;
  await writeStoreFile(seeded);
  return seeded;
}

async function writeStoreFile(records: ShowcaseReferenceRecord[]): Promise<void> {
  const filePath = getShowcaseStorePath();
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(/*turbopackIgnore: true*/ tmpPath, JSON.stringify(records, null, 2) + '\n', 'utf-8');
  await fs.rename(/*turbopackIgnore: true*/ tmpPath, /*turbopackIgnore: true*/ filePath);
}

export async function listAdminReferences(): Promise<ShowcaseReferenceRecord[]> {
  const records = await readStoreFile();
  return [...records].sort((a, b) => a.displayOrder - b.displayOrder || a.companyName.localeCompare(b.companyName));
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
  const record: ShowcaseReferenceRecord = {
    ...input,
    id: 'ref_' + crypto.randomBytes(8).toString('hex'),
    publicCustomerUrl: normalizedUrl,
    slug: uniqueSlug,
    publicationApprovedAt: input.publicationApproved ? now : null,
    lastDomainCheck: null,
    lastDomainHttpStatus: null,
    lastDomainNote: null,
    createdAt: now,
    updatedAt: now,
  };

  records.push(record);
  await writeStoreFile(records);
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

  // If URL changed, reset domain verification until re-verified
  const urlChanged = nextUrl !== prev.publicCustomerUrl;
  const approvedChangedToTrue = patch.publicationApproved === true && !prev.publicationApproved;
  const approvedChangedToFalse = patch.publicationApproved === false;

  const updated: ShowcaseReferenceRecord = {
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
    updatedAt: now,
  };

  records[idx] = updated;
  await writeStoreFile(records);
  return updated;
}

export async function deleteAdminReference(id: string): Promise<boolean> {
  const records = await readStoreFile();
  const next = records.filter((r) => r.id !== id);
  if (next.length === records.length) return false;
  await writeStoreFile(next);
  return true;
}

/**
 * PHASE 23 — Voluntary customer opt-in submission.
 * Always enters review queue strictly UNCLASSIFIED & unpublished.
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
    countryCode: input.countryCode ?? null,
    companyLogo: null,
    previewImage: null,
    publicDescription: input.publicDescription,
    localizedDescriptions: {},
    enabledPublicFeatures: [],
    isPublished: false,
    isFeatured: false,
    isInternalProject: false,
    isTestEnvironment: false,
    publicationApproved: false,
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
      : 'Customer voluntary opt-in request awaiting administrative verification.',
  });

  return { id: created.id, alreadyQueued: false };
}

export interface PublicShowcasePayload {
  independent: PublicShowcaseReference[];
  internalShowcase: PublicShowcaseReference[];
  featured: PublicShowcaseReference[];
  stats: PublicShowcaseStats;
  countries: { code: string; count: number }[];
  latestUpdatedAt: string | null;
}

/**
 * Strictly allowlisted public payload for server components, public API,
 * JSON-LD structured data, and sitemap generation.
 */
export async function getPublicShowcaseData(): Promise<PublicShowcasePayload> {
  const records = await listAdminReferences();
  const independent: PublicShowcaseReference[] = [];
  const internalShowcase: PublicShowcaseReference[] = [];
  const countryMap = new Map<string, number>();
  let latestUpdatedAt: string | null = null;

  for (const raw of records) {
    const pub = toPublicReference(raw);
    if (!pub) continue;

    if (!latestUpdatedAt || raw.updatedAt > latestUpdatedAt) {
      latestUpdatedAt = raw.updatedAt;
    }

    if (pub.isInternalProject || pub.integrationType === 'INTERNAL_PROJECT') {
      internalShowcase.push(pub);
    } else {
      independent.push(pub);
      if (pub.countryCode) {
        countryMap.set(pub.countryCode, (countryMap.get(pub.countryCode) || 0) + 1);
      }
    }
  }

  const featured = independent.filter((r) => r.isFeatured).slice(0, 8);
  const countries = Array.from(countryMap.entries())
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));

  return {
    independent,
    internalShowcase,
    featured,
    stats: computePublicStats(records),
    countries,
    latestUpdatedAt,
  };
}
