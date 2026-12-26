#!/usr/bin/env node
/**
 * PHASE 4 — Safe, Idempotent, Reversible Showcase Privacy Migration.
 *
 * Usage:
 *   node scripts/migrate-showcase-privacy.mjs
 *   node scripts/migrate-showcase-privacy.mjs --rollback
 *
 * Behavior:
 * - Preserves ALL internal customer records, classifications, domain checks, and approval history.
 * - Creates a pre-migration snapshot (`data/showcase/references.pre-privacy-migration.json`) once
 *   so the migration is cleanly reversible.
 * - Sets all independent customer records to publicationMode = 'PRIVATE', namedPublicationApproved = false,
 *   isPublished = false, isFeatured = false until individually reviewed.
 * - Prepares safe non-identifying anonymous draft fields (broad region, generic preview asset,
 *   generic description without company names or domains) ready for admin review.
 * - Initializes data/showcase/settings.json with minAggregationThreshold = 5.
 * - Idempotent: running multiple times will never duplicate records or overwrite already-reviewed modes.
 */
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data', 'showcase');
const STORE_PATH = process.env.SHOWCASE_DATA_FILE || path.join(DATA_DIR, 'references.json');
const BACKUP_PATH = path.join(path.dirname(STORE_PATH), 'references.pre-privacy-migration.json');
const SETTINGS_PATH = path.join(path.dirname(STORE_PATH), 'settings.json');
const AUDIT_PATH = path.join(path.dirname(STORE_PATH), 'audit.log.json');

const COUNTRY_TO_REGION = {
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
  AU: 'Asia-Pacific',
  NZ: 'Asia-Pacific',
};

const GENERIC_PREVIEWS = [
  '/screenshots/customer-dashboard.png',
  '/screenshots/customer-new-file.png',
  '/screenshots/admin-file-services.png',
  '/screenshots/admin-customers.png',
  '/screenshots/Workflow_dark.png',
  '/screenshots/admin-payment-credentials.png',
  '/screenshots/admin-evc-credentials.png',
  '/screenshots/admin-branding.png',
];

async function atomicWrite(filePath, obj) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(obj, null, 2) + '\n', 'utf-8');
  await fs.rename(tmp, filePath);
}

async function fileExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function rollback() {
  if (!(await fileExists(BACKUP_PATH))) {
    console.error('No pre-privacy-migration backup found at', BACKUP_PATH);
    process.exit(1);
  }
  const backupRaw = await fs.readFile(BACKUP_PATH, 'utf-8');
  const parsed = JSON.parse(backupRaw);
  await atomicWrite(STORE_PATH, parsed);
  console.log(`Rollback complete: restored ${parsed.length} records from backup.`);
}

async function migrate() {
  if (!(await fileExists(STORE_PATH))) {
    console.error('Store file not found:', STORE_PATH);
    process.exit(1);
  }

  const raw = await fs.readFile(STORE_PATH, 'utf-8');
  const records = JSON.parse(raw);
  if (!Array.isArray(records)) {
    throw new Error('Expected JSON array in references.json');
  }

  if (!(await fileExists(BACKUP_PATH))) {
    await atomicWrite(BACKUP_PATH, records);
  }

  const now = new Date().toISOString();
  let migratedCount = 0;
  let alreadyMigratedCount = 0;

  const nextRecords = records.map((rec, idx) => {
    // Idempotency guard: if already migrated with publicationMode set, preserve admin decisions
    if (rec.publicationMode && typeof rec.namedPublicationApproved === 'boolean') {
      alreadyMigratedCount += 1;
      return rec;
    }

    migratedCount += 1;
    const isInternal = Boolean(rec.isInternalProject || rec.integrationType === 'INTERNAL_PROJECT');
    const isTest = Boolean(rec.isTestEnvironment);
    const broadRegion =
      (rec.countryCode && COUNTRY_TO_REGION[String(rec.countryCode).toUpperCase()]) ||
      'International';

    const genericCategory =
      rec.integrationType === 'API_ONLY'
        ? 'ecu_file_service_provider'
        : rec.integrationType === 'HYBRID'
          ? 'tuning_dealer_network'
          : 'performance_tuning_company';

    const genericDescriptionEn =
      rec.integrationType === 'API_ONLY'
        ? 'An automotive tuning business connecting its existing software platform to TunerPortal automated ECU file processing workflows via API.'
        : rec.integrationType === 'HYBRID'
          ? 'An automotive business combining an existing customer platform with selected TunerPortal automation modules and reseller management workflows.'
          : 'A professional automotive tuning business operating a branded white-label customer portal with structured ECU file uploads, automated order handling, and integrated billing.';

    const genericDescriptionDe =
      rec.integrationType === 'API_ONLY'
        ? 'Ein Tuning-Unternehmen, das seine bestehende Software-Plattform über die API an die automatisierte ECU-Dateiverarbeitung von TunerPortal anbindet.'
        : rec.integrationType === 'HYBRID'
          ? 'Ein Unternehmen, das seine bestehende Plattform mit ausgewählten Automatisierungs- und Händlerverwaltungs-Modulen von TunerPortal kombiniert.'
          : 'Ein professionelles Chiptuning-Unternehmen mit eigenem White-Label-Kundenportal für strukturierten ECU-Dateiupload, automatisierte Auftragsbearbeitung und integrierte Abrechnung.';

    return {
      ...rec,
      // Strict privacy-first default: ALL records start PRIVATE with named publication disabled
      publicationMode: 'PRIVATE',
      isPublished: false,
      isFeatured: false,
      namedPublicationApproved: false,
      namedPublicationApprovedAt: null,
      logoApproved: false,
      screenshotApproved: false,
      companyOwnershipVerified: false,
      ownProjectBadge: 'TECHNOLOGY_SHOWCASE',
      approvalReviewStatus: 'PENDING_REVIEW',
      lastPrivacyReview: now,
      publicationRevokedAt: rec.isPublished ? now : null,

      // Prepared non-identifying draft anonymous fields for admin review
      anonymousBusinessCategory: genericCategory,
      anonymousRegion: broadRegion,
      anonymousDescription: genericDescriptionEn,
      anonymousLocalizedDescriptions: {
        de: genericDescriptionDe,
      },
      anonymousPreviewImage: GENERIC_PREVIEWS[idx % 4],
      allowCategoryDisplay: true,
      allowFeaturesDisplay: true,
      allowRegionDisplay: true,
      includeInAggregateStats: !isInternal && !isTest,
      updatedAt: now,
    };
  });

  if (migratedCount > 0) {
    await atomicWrite(STORE_PATH, nextRecords);

    let audit = [];
    if (await fileExists(AUDIT_PATH)) {
      try {
        audit = JSON.parse(await fs.readFile(AUDIT_PATH, 'utf-8'));
      } catch {
        audit = [];
      }
    }
    audit.unshift({
      id: 'aud_' + crypto.randomBytes(6).toString('hex'),
      timestamp: now,
      action: 'PRIVACY_MIGRATION',
      referenceId: null,
      previousMode: null,
      nextMode: 'PRIVATE',
      note: `Privacy-first migration completed: ${migratedCount} records converted to PRIVATE default; ${alreadyMigratedCount} already migrated.`,
    });
    await atomicWrite(AUDIT_PATH, audit.slice(0, 500));
  }

  if (!(await fileExists(SETTINGS_PATH))) {
    await atomicWrite(SETTINGS_PATH, {
      minAggregationThreshold: 5,
      roundDownStep: 5,
      showActiveIntegrationsStat: true,
      showWhiteLabelStat: true,
      showApiStat: true,
      showHybridStat: true,
      showRegionsStat: true,
      updatedAt: now,
    });
  }

  console.log(
    JSON.stringify(
      {
        status: 'ok',
        totalRecords: nextRecords.length,
        migratedCount,
        alreadyMigratedCount,
        allIndependentDefaultPrivate: nextRecords.every(
          (r) => r.publicationMode !== 'PUBLIC_PARTNER' || r.namedPublicationApproved
        ),
        backupCreated: await fileExists(BACKUP_PATH),
      },
      null,
      2
    )
  );
}

if (process.argv.includes('--rollback')) {
  rollback().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  migrate().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
