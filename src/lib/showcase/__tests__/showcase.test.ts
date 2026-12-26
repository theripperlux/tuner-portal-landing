import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';

vi.mock('server-only', () => ({}));

import {
  DEFAULT_PRIVACY_SETTINGS,
  adminCreateReferenceSchema,
  buildOpaqueAnonymousId,
  computeAdminSummary,
  computePrivacySafeStats,
  formatRoundedThreshold,
  isEligibleForAnonymousDisplay,
  isEligibleForOwnProjectDisplay,
  isEligibleForPublicPartnerDisplay,
  isForbiddenAdminOrPrivateUrl,
  mapExactUserCountToSizeRange,
  normalizeLegacyRecord,
  sanitizeAnonymousText,
  toPublicAnonymousImplementation,
  toPublicOwnProject,
  toPublicPartnerReference,
} from '@/lib/showcase/validation';
import { INITIAL_CANDIDATE_REFERENCES, buildCandidateRecord, mergeSeedCandidates } from '@/lib/showcase/seed';
import {
  createAdminReference,
  getPublicShowcaseData,
  listAuditLogs,
  makeReferencePrivateImmediately,
  submitCustomerOptIn,
  updateAdminReference,
  updatePrivacySettings,
} from '@/lib/showcase/store';
import { ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES } from '@/lib/showcase/illustrativeTemplates';
import { ACTIVE_LOCALES } from '@/config/site';
import type { ShowcaseReferenceRecord } from '@/lib/showcase/types';

function makeSyntheticConfidentialRecord(
  overrides: Partial<ShowcaseReferenceRecord> = {}
): ShowcaseReferenceRecord {
  return normalizeLegacyRecord({
    id: 'ref_synth_secret_9911',
    companyName: 'SYNTH_SECRET_TUNING_GMBH',
    publicCustomerUrl: 'https://portal.synth-secret-client.example',
    slug: 'synth-secret-tuning-gmbh',
    integrationType: 'FULL_WHITE_LABEL',
    publicationMode: 'PRIVATE',
    countryCode: 'DE',
    companyLogo: '/uploads/showcase/secret-logo.png',
    previewImage: '/uploads/showcase/secret-client-screenshot.png',
    publicDescription: 'Confidential internal description mentioning owner@synth-secret-client.example and balance 9999 EUR',
    localizedDescriptions: { de: 'Geheime interne Notiz zu SYNTH_SECRET_TUNING_GMBH' },
    enabledPublicFeatures: ['custom_branding', 'automated_delivery', 'payment_integration'],
    anonymousBusinessCategory: 'performance_tuning_company',
    anonymousRegion: 'Central Europe',
    anonymousDescription:
      'A professional automotive tuning business operating a branded customer portal with automated ECU file workflows.',
    anonymousLocalizedDescriptions: {
      de: 'Ein professionelles Chiptuning-Unternehmen mit eigenem White-Label-Kundenportal.',
    },
    anonymousPreviewImage: '/screenshots/customer-dashboard.png',
    allowCategoryDisplay: true,
    allowFeaturesDisplay: true,
    allowRegionDisplay: true,
    includeInAggregateStats: true,
    isPublished: true,
    isFeatured: true,
    isInternalProject: false,
    isTestEnvironment: false,
    publicationApproved: true,
    namedPublicationApproved: false,
    companyOwnershipVerified: false,
    businessRelationshipConfirmed: true,
    publicInfoApproved: true,
    logoApproved: true,
    screenshotApproved: true,
    domainVerified: true,
    domainStatus: 'VERIFIED',
    displayOrder: 10,
    reviewNote: 'PRIVATE NOTE: contact +49-555-0199, credit balance 4500 EUR, admin.synth-secret-client.example',
    ...overrides,
  });
}

describe('Phase 26 — Privacy-First Governance, Allowlists & Leakage Prevention', () => {
  it('blocks administration domains, private IPs, HTTP URLs, and credentials', () => {
    expect(isForbiddenAdminOrPrivateUrl('https://admin.synth-client.example').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://superadmin.synth-client.example').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://portal.synth-client.example/admin').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('http://portal.synth-client.example').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://127.0.0.1').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://192.168.1.50').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://user:pass@portal.synth-client.example').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://portal.synth-client.example').valid).toBe(true);

    const zodRes = adminCreateReferenceSchema.safeParse({
      companyName: 'Test Admin Block',
      publicCustomerUrl: 'https://admin.synth-client.example',
    });
    expect(zodRes.success).toBe(false);
  });

  it('imports all 32 candidates strictly as PRIVATE, UNCLASSIFIED, unpublished and idempotently', () => {
    expect(INITIAL_CANDIDATE_REFERENCES).toHaveLength(32);
    const first = mergeSeedCandidates([]);
    expect(first.addedCount).toBe(32);
    for (const rec of first.records) {
      expect(rec.publicationMode).toBe('PRIVATE');
      expect(rec.integrationType).toBe('UNCLASSIFIED');
      expect(rec.isPublished).toBe(false);
      expect(rec.publicationApproved).toBe(false);
      expect(rec.namedPublicationApproved).toBe(false);
      expect(rec.companyOwnershipVerified).toBe(false);
      expect(rec.domainVerified).toBe(false);
      expect(toPublicAnonymousImplementation(rec)).toBeNull();
      expect(toPublicPartnerReference(rec)).toBeNull();
      expect(toPublicOwnProject(rec)).toBeNull();
    }

    const second = mergeSeedCandidates(first.records);
    expect(second.addedCount).toBe(0);
    expect(second.skippedCount).toBe(32);
  });

  it('completely excludes PRIVATE records from all public projections', () => {
    const secret = makeSyntheticConfidentialRecord({ publicationMode: 'PRIVATE' });
    expect(isEligibleForAnonymousDisplay(secret)).toBe(false);
    expect(isEligibleForPublicPartnerDisplay(secret)).toBe(false);
    expect(isEligibleForOwnProjectDisplay(secret)).toBe(false);
    expect(toPublicAnonymousImplementation(secret)).toBeNull();
    expect(toPublicPartnerReference(secret)).toBeNull();
    expect(toPublicOwnProject(secret)).toBeNull();
  });

  it('strips ALL confidential fields when projecting ANONYMOUS records (zero leaks)', () => {
    const anonRecord = makeSyntheticConfidentialRecord({
      publicationMode: 'ANONYMOUS',
      // Deliberately inject a leak attempt inside a localized description
      anonymousLocalizedDescriptions: {
        de: 'Ein professionelles Chiptuning-Unternehmen mit eigenem Portal.',
        fr: 'Client SYNTH_SECRET_TUNING_GMBH sur portal.synth-secret-client.example',
      },
    });

    const allowedRegions = new Set(['Central Europe'] as const);
    const projected = toPublicAnonymousImplementation(anonRecord, allowedRegions);
    expect(projected).not.toBeNull();

    const serialized = JSON.stringify(projected);
    expect(serialized).not.toContain('SYNTH_SECRET_TUNING_GMBH');
    expect(serialized).not.toContain('synth-secret-client.example');
    expect(serialized).not.toContain('ref_synth_secret_9911');
    expect(serialized).not.toContain('secret-logo.png');
    expect(serialized).not.toContain('secret-client-screenshot.png');
    expect(serialized).not.toContain('owner@');
    expect(serialized).not.toContain('4500');
    expect(serialized).not.toContain('admin.');
    expect(projected?.publicId).toBe(buildOpaqueAnonymousId(anonRecord.id));
    expect(projected?.previewImage).toBe('/screenshots/customer-dashboard.png');
    expect(projected?.ctaRoute).toBe('/white-label-tuning-portal');
    // Leaking French description was scrubbed out automatically
    expect(projected?.localizedDescriptions.fr).toBeUndefined();
    expect(projected?.localizedDescriptions.de).toBeTruthy();
  });

  it('scrubs accidental domain/email/company leaks in sanitizeAnonymousText', () => {
    const rec = makeSyntheticConfidentialRecord();
    expect(sanitizeAnonymousText('Visit https://portal.synth-secret-client.example now', rec)).toBe('');
    expect(sanitizeAnonymousText('Contact owner@example.com for details', rec)).toBe('');
    expect(sanitizeAnonymousText('Powered by SYNTH_SECRET_TUNING_GMBH', rec)).toBe('');
    expect(sanitizeAnonymousText('Automated white-label tuning workflow.', rec)).toBe(
      'Automated white-label tuning workflow.'
    );
  });

  it('enforces explicit namedPublicationApproved for PUBLIC_PARTNER and companyOwnershipVerified for OWN_PROJECT', () => {
    const unapprovedPartner = makeSyntheticConfidentialRecord({
      publicationMode: 'PUBLIC_PARTNER',
      namedPublicationApproved: false,
    });
    expect(isEligibleForPublicPartnerDisplay(unapprovedPartner)).toBe(false);
    expect(toPublicPartnerReference(unapprovedPartner)).toBeNull();

    const approvedPartner = makeSyntheticConfidentialRecord({
      publicationMode: 'PUBLIC_PARTNER',
      namedPublicationApproved: true,
    });
    expect(isEligibleForPublicPartnerDisplay(approvedPartner)).toBe(true);
    const pubPartner = toPublicPartnerReference(approvedPartner);
    expect(pubPartner?.companyName).toBe('SYNTH_SECRET_TUNING_GMBH');
    expect(JSON.stringify(pubPartner)).not.toContain('4500');
    expect(JSON.stringify(pubPartner)).not.toContain('ref_synth_secret_9911');

    const unverifiedOwn = makeSyntheticConfidentialRecord({
      publicationMode: 'OWN_PROJECT',
      companyOwnershipVerified: false,
      isInternalProject: true,
    });
    expect(isEligibleForOwnProjectDisplay(unverifiedOwn)).toBe(false);

    const verifiedOwn = makeSyntheticConfidentialRecord({
      publicationMode: 'OWN_PROJECT',
      companyOwnershipVerified: true,
      isInternalProject: true,
    });
    expect(isEligibleForOwnProjectDisplay(verifiedOwn)).toBe(true);
    expect(toPublicOwnProject(verifiedOwn)?.badge).toBe('TECHNOLOGY_SHOWCASE');
  });

  it('enforces minimum aggregation threshold >= 5, rounds down truthfully, and excludes own/test/duplicate records', () => {
    expect(formatRoundedThreshold(4, 5, 5)).toBeNull();
    expect(formatRoundedThreshold(5, 5, 5)).toBe('5+');
    expect(formatRoundedThreshold(9, 5, 5)).toBe('5+');
    expect(formatRoundedThreshold(14, 5, 5)).toBe('10+');

    const records: ShowcaseReferenceRecord[] = [];
    // 6 distinct verified Central Europe white-label businesses
    for (let i = 1; i <= 6; i++) {
      records.push(
        makeSyntheticConfidentialRecord({
          id: `ref_ce_${i}`,
          companyName: `Synth CE Corp ${i}`,
          publicCustomerUrl: `https://portal.synth-ce-${i}.example`,
          anonymousRegion: 'Central Europe',
          publicationMode: 'PRIVATE',
        })
      );
    }
    // Duplicate of #1 (must not double-count)
    records.push(
      makeSyntheticConfidentialRecord({
        id: 'ref_ce_dup',
        companyName: 'Synth CE Corp 1',
        publicCustomerUrl: 'https://portal.synth-ce-1.example',
        anonymousRegion: 'Central Europe',
      })
    );
    // 2 Western Europe API businesses (below threshold of 5 -> must be suppressed!)
    for (let i = 1; i <= 2; i++) {
      records.push(
        makeSyntheticConfidentialRecord({
          id: `ref_we_${i}`,
          companyName: `Synth WE API ${i}`,
          publicCustomerUrl: `https://api.synth-we-${i}.example`,
          integrationType: 'API_ONLY',
          anonymousRegion: 'Western Europe',
        })
      );
    }
    // 1 Own project + 1 Test env (must never be counted as independent customers)
    records.push(
      makeSyntheticConfidentialRecord({
        id: 'ref_own_1',
        companyName: 'Internal Demo Platform',
        publicCustomerUrl: 'https://demo.synth-internal.example',
        publicationMode: 'OWN_PROJECT',
        companyOwnershipVerified: true,
        isInternalProject: true,
      }),
      makeSyntheticConfidentialRecord({
        id: 'ref_test_1',
        companyName: 'Test Sandbox',
        publicCustomerUrl: 'https://test.synth-sandbox.example',
        isTestEnvironment: true,
      })
    );

    const { stats, allowedRegions } = computePrivacySafeStats(records, DEFAULT_PRIVACY_SETTINGS);
    // 6 CE + 2 WE = 8 verified independent businesses -> rounds down truthfully to "5+"
    expect(stats.activeIntegrationsLabel).toBe('5+');
    // 6 WL -> rounds down to "5+"
    expect(stats.whiteLabelLabel).toBe('5+');
    // 2 API (< 5) -> suppressed to null!
    expect(stats.apiAutomationLabel).toBeNull();
    // Only Central Europe meets >= 5; Western Europe (2) is suppressed!
    expect(allowedRegions.has('Central Europe')).toBe(true);
    expect(allowedRegions.has('Western Europe')).toBe(false);

    // Summary accurately counts modes
    const summary = computeAdminSummary(records);
    expect(summary.totalCandidates).toBe(11);
    expect(summary.ownProjectPublished).toBe(1);
    expect(summary.testEnvironments).toBe(1);
  });

  it('maps exact user counts strictly into the 8 anonymized size ranges and enforces combination suppression', () => {
    expect(mapExactUserCountToSizeRange(0)).toBeNull();
    expect(mapExactUserCountToSizeRange(-5)).toBeNull();
    expect(mapExactUserCountToSizeRange(1)).toBe('1_49');
    expect(mapExactUserCountToSizeRange(49)).toBe('1_49');
    expect(mapExactUserCountToSizeRange(50)).toBe('50_99');
    expect(mapExactUserCountToSizeRange(150)).toBe('100_249');
    expect(mapExactUserCountToSizeRange(412)).toBe('250_499');
    expect(mapExactUserCountToSizeRange(890)).toBe('500_999');
    expect(mapExactUserCountToSizeRange(1800)).toBe('1000_2499');
    expect(mapExactUserCountToSizeRange(3200)).toBe('2500_4999');
    expect(mapExactUserCountToSizeRange(7500)).toBe('5000_plus');

    // Cohort: 5 Central Europe FULL_WHITE_LABEL + 1 Central Europe API_ONLY
    // Central Europe meets >= 5 overall, but Central Europe + API_ONLY has only 1 record ->
    // its broadRegion AND userSizeRange MUST be suppressed to prevent re-identification!
    const cohort: ShowcaseReferenceRecord[] = [];
    for (let i = 1; i <= 5; i++) {
      cohort.push(
        makeSyntheticConfidentialRecord({
          id: `ref_wl_${i}`,
          companyName: `Synth WL ${i}`,
          publicCustomerUrl: `https://portal.synth-wl-${i}.example`,
          publicationMode: 'ANONYMOUS',
          integrationType: 'FULL_WHITE_LABEL',
          anonymousRegion: 'Central Europe',
          verifiedUserSizeRange: '100_249',
          allowSizeRangeDisplay: true,
        })
      );
    }
    const uniqueApiInCe = makeSyntheticConfidentialRecord({
      id: 'ref_api_unique',
      companyName: 'Synth Unique API',
      publicCustomerUrl: 'https://api.synth-unique.example',
      publicationMode: 'ANONYMOUS',
      integrationType: 'API_ONLY',
      anonymousRegion: 'Central Europe',
      verifiedUserSizeRange: '250_499',
      allowSizeRangeDisplay: true,
    });
    cohort.push(uniqueApiInCe);

    const { allowedRegions, allowedRegionTypeCombos, allowedTypeCohorts } =
      computePrivacySafeStats(cohort, DEFAULT_PRIVACY_SETTINGS);

    const safeWl = toPublicAnonymousImplementation(
      cohort[0],
      allowedRegions,
      allowedRegionTypeCombos,
      allowedTypeCohorts
    );
    expect(safeWl?.broadRegion).toBe('Central Europe');
    expect(safeWl?.userSizeRange).toBe('100_249');

    const safeUniqueApi = toPublicAnonymousImplementation(
      uniqueApiInCe,
      allowedRegions,
      allowedRegionTypeCombos,
      allowedTypeCohorts
    );
    // Geography + size range suppressed because Central Europe + API_ONLY cohort < 5!
    expect(safeUniqueApi?.broadRegion).toBeNull();
    expect(safeUniqueApi?.userSizeRange).toBeNull();
  });
});

describe('Phase 21 & 26 — Store Revocation (MAKE PRIVATE IMMEDIATELY), Audit Trail & Opt-In', () => {
  let tmpFile = '';

  afterEach(async () => {
    delete process.env.SHOWCASE_DATA_FILE;
    if (tmpFile) {
      const dir = path.dirname(tmpFile);
      await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
      tmpFile = '';
    }
  });

  it('queues opt-in strictly as PRIVATE and immediately revokes exposure via MAKE PRIVATE IMMEDIATELY', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'tp-privacy-test-'));
    tmpFile = path.join(tmpDir, 'references.json');
    process.env.SHOWCASE_DATA_FILE = tmpFile;

    // 1. Voluntary opt-in enters queue strictly PRIVATE & unpublished
    const optIn = await submitCustomerOptIn({
      companyName: 'SYNTH_OPTIN_PERFORMANCE',
      publicCustomerUrl: 'https://portal.synth-optin.example',
      countryCode: 'DE',
      publicDescription: 'Independent performance tuning portal using TunerPortal.',
    });
    expect(optIn.alreadyQueued).toBe(false);

    let publicPayload = await getPublicShowcaseData();
    expect(JSON.stringify(publicPayload)).not.toContain('SYNTH_OPTIN_PERFORMANCE');
    expect(JSON.stringify(publicPayload)).not.toContain('synth-optin.example');

    // 2. Admin approves as ANONYMOUS -> visible anonymously with ZERO name/domain leak
    await updateAdminReference(optIn.id, {
      publicationMode: 'ANONYMOUS',
      integrationType: 'FULL_WHITE_LABEL',
      isPublished: true,
      publicationApproved: true,
      businessRelationshipConfirmed: true,
      domainVerified: true,
      domainStatus: 'VERIFIED',
      anonymousDescription: 'A tuning business operating a branded customer portal.',
    });

    publicPayload = await getPublicShowcaseData();
    expect(publicPayload.anonymousImplementations).toHaveLength(1);
    expect(JSON.stringify(publicPayload)).not.toContain('SYNTH_OPTIN_PERFORMANCE');
    expect(JSON.stringify(publicPayload)).not.toContain('synth-optin.example');

    // 3. Admin creates an authorized PUBLIC_PARTNER then clicks MAKE PRIVATE IMMEDIATELY
    const partnerRec = await createAdminReference({
      ...buildCandidateRecord({
        order: 99,
        companyName: 'SYNTH_AUTH_PARTNER',
        publicCustomerUrl: 'https://portal.synth-auth-partner.example',
      }),
      publicationMode: 'PUBLIC_PARTNER',
      integrationType: 'API_ONLY',
      isPublished: true,
      publicationApproved: true,
      namedPublicationApproved: true,
      businessRelationshipConfirmed: true,
      publicInfoApproved: true,
      domainVerified: true,
      domainStatus: 'VERIFIED',
      publicDescription: 'Authorized API partner.',
    });

    publicPayload = await getPublicShowcaseData();
    expect(publicPayload.publicPartners).toHaveLength(1);
    expect(publicPayload.publicPartners[0].companyName).toBe('SYNTH_AUTH_PARTNER');

    // Trigger immediate revocation
    const revoked = await makeReferencePrivateImmediately(partnerRec.id);
    expect(revoked?.publicationMode).toBe('PRIVATE');
    expect(revoked?.isPublished).toBe(false);
    expect(revoked?.namedPublicationApproved).toBe(false);
    expect(revoked?.publicationRevokedAt).toBeTruthy();

    // Immediately excluded from public payload
    publicPayload = await getPublicShowcaseData();
    expect(publicPayload.publicPartners).toHaveLength(0);
    expect(JSON.stringify(publicPayload)).not.toContain('SYNTH_AUTH_PARTNER');
    expect(JSON.stringify(publicPayload)).not.toContain('synth-auth-partner.example');

    // Verify internal audit trail recorded revocation & settings updates
    await updatePrivacySettings({ minAggregationThreshold: 5, showHybridStat: false });
    const logs = await listAuditLogs(20);
    expect(logs.some((e) => e.action === 'MAKE_PRIVATE_IMMEDIATELY')).toBe(true);
    expect(logs.some((e) => e.action === 'SETTINGS_UPDATED')).toBe(true);
  });
});

describe('Phase 24 & 27 — 12-Locale SEO Parity & Illustrative Architecture Templates', () => {
  it('verifies all 5 illustrative templates use only internal product routes and generic screenshots', () => {
    expect(ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES.length).toBeGreaterThanOrEqual(5);
    for (const tpl of ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES) {
      expect(tpl.previewImage.startsWith('/screenshots/')).toBe(true);
      expect(tpl.ctaRoute.startsWith('/')).toBe(true);
      expect(tpl.ctaRoute).not.toContain('http');
    }
  });

  it('verifies all 12 locale message bundles have full Showcase parity and unique localized SEO tags', async () => {
    const enPath = path.join(process.cwd(), 'messages', 'en.json');
    const enJson = JSON.parse(await fs.readFile(enPath, 'utf-8'));
    const enKeys = Object.keys(enJson.Showcase).sort();

    for (const loc of ACTIVE_LOCALES) {
      const locJson = JSON.parse(
        await fs.readFile(path.join(process.cwd(), 'messages', `${loc}.json`), 'utf-8')
      );
      expect(Object.keys(locJson.Showcase).sort()).toEqual(enKeys);
      expect(locJson.Showcase.metaTitle.length).toBeGreaterThan(20);
      expect(locJson.Showcase.metaDescription.length).toBeGreaterThan(loc === 'zh' ? 35 : 60);
      expect(locJson.Showcase.brandPositioningLine.length).toBeGreaterThan(10);
      expect(locJson.Showcase.sizeRange_1_49.length).toBeGreaterThan(3);
      expect(locJson.Showcase.sizeRange_5000_plus.length).toBeGreaterThan(3);
      const serialized = JSON.stringify(locJson.Showcase).toLowerCase();
      expect(serialized).not.toContain('poaching');
      expect(serialized).not.toContain('abwerbung');
      if (loc !== 'en') {
        expect(locJson.Showcase.metaTitle).not.toBe(enJson.Showcase.metaTitle);
        expect(locJson.Showcase.heroTitle).not.toBe(enJson.Showcase.heroTitle);
      }
    }
    expect(enJson.Showcase.privacyNoticeTitle).toBe('Confidentiality by Design');
    const deJson = JSON.parse(
      await fs.readFile(path.join(process.cwd(), 'messages', 'de.json'), 'utf-8')
    );
    expect(deJson.Showcase.privacyNoticeTitle).toBe('Vertraulichkeit als Standard');
  });
});
