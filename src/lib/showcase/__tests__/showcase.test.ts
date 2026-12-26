import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  INITIAL_CANDIDATE_REFERENCES,
  buildCandidateRecord,
  mergeSeedCandidates,
} from '../seed';
import {
  computeAdminSummary,
  computePublicStats,
  isEligibleForPublicDisplay,
  isForbiddenAdminOrPrivateUrl,
  toPublicReference,
} from '../validation';
import { isPrivateIpAddress } from '../domainCheck';
import {
  createAdminSessionCookieValue,
  verifyAdminPassphrase,
  verifyAdminSessionCookieValue,
} from '../adminAuth';
import type { ShowcaseReferenceRecord } from '../types';
import { ACTIVE_LOCALES } from '@/config/site';
import {
  ANONYMIZED_COUNTRY_COUNTS,
  ANONYMIZED_SYSTEMS,
  ANONYMIZED_SYSTEM_STATS,
} from '@/data/anonymizedSystems';

function makeApprovedRecord(overrides: Partial<ShowcaseReferenceRecord> = {}): ShowcaseReferenceRecord {
  const base = buildCandidateRecord({
    order: 1,
    companyName: 'Verified Tuning Co',
    publicCustomerUrl: 'https://portal.verifiedtuning.de',
  });
  return {
    ...base,
    integrationType: 'FULL_WHITE_LABEL',
    countryCode: 'DE',
    publicDescription: 'Verified white-label ECU file service.',
    isPublished: true,
    publicationApproved: true,
    businessRelationshipConfirmed: true,
    publicInfoApproved: true,
    domainVerified: true,
    domainStatus: 'VERIFIED',
    ...overrides,
  };
}

describe('Powered by TunerPortal — Seed, Governance, Privacy & SEO', () => {
  it('prepares all 32 initial candidate records strictly UNCLASSIFIED and unpublished', () => {
    expect(INITIAL_CANDIDATE_REFERENCES).toHaveLength(32);

    const { records, addedCount, skippedCount } = mergeSeedCandidates([]);
    expect(addedCount).toBe(32);
    expect(skippedCount).toBe(0);
    expect(records).toHaveLength(32);

    for (const r of records) {
      expect(r.integrationType).toBe('UNCLASSIFIED');
      expect(r.isPublished).toBe(false);
      expect(r.isFeatured).toBe(false);
      expect(r.publicationApproved).toBe(false);
      expect(r.logoApproved).toBe(false);
      expect(r.screenshotApproved).toBe(false);
      expect(r.domainVerified).toBe(false);
      expect(isEligibleForPublicDisplay(r)).toBe(false);
      expect(toPublicReference(r)).toBeNull();
    }

    // Verify specific candidate review flags
    const akTest = records.find((r) => r.publicCustomerUrl === 'https://test.aktuning.com');
    expect(akTest?.isTestEnvironment).toBe(true);

    const internalTp = records.find((r) => r.publicCustomerUrl === 'https://customer.tunerportal.com');
    expect(internalTp?.isInternalProject).toBe(true);
  });

  it('keeps candidate import 100% idempotent without overwriting manual classifications', () => {
    const first = mergeSeedCandidates([]);
    first.records[0] = {
      ...first.records[0],
      integrationType: 'API_ONLY',
      countryCode: 'DE',
      publicDescription: 'Manually classified API partner.',
    };

    const second = mergeSeedCandidates(first.records);
    expect(second.addedCount).toBe(0);
    expect(second.skippedCount).toBe(32);
    expect(second.records).toHaveLength(32);
    expect(second.records[0].integrationType).toBe('API_ONLY');
    expect(second.records[0].publicDescription).toBe('Manually classified API partner.');
  });

  it('enforces every Phase 7 publication rule and immediate unpublishing', () => {
    const valid = makeApprovedRecord();
    expect(isEligibleForPublicDisplay(valid)).toBe(true);
    expect(toPublicReference(valid)).not.toBeNull();

    expect(isEligibleForPublicDisplay(makeApprovedRecord({ integrationType: 'UNCLASSIFIED' }))).toBe(false);
    expect(isEligibleForPublicDisplay(makeApprovedRecord({ publicationApproved: false }))).toBe(false);
    expect(isEligibleForPublicDisplay(makeApprovedRecord({ isPublished: false }))).toBe(false);
    expect(isEligibleForPublicDisplay(makeApprovedRecord({ businessRelationshipConfirmed: false }))).toBe(false);
    expect(isEligibleForPublicDisplay(makeApprovedRecord({ publicInfoApproved: false }))).toBe(false);
    expect(isEligibleForPublicDisplay(makeApprovedRecord({ domainVerified: false }))).toBe(false);
    expect(isEligibleForPublicDisplay(makeApprovedRecord({ domainStatus: 'TEMPORARILY_UNAVAILABLE' }))).toBe(false);
    expect(isEligibleForPublicDisplay(makeApprovedRecord({ isTestEnvironment: true }))).toBe(false);
  });

  it('strictly blocks administration domains, private hosts, HTTP, and credential URLs', () => {
    expect(isForbiddenAdminOrPrivateUrl('https://portal.example.de').valid).toBe(true);
    expect(isForbiddenAdminOrPrivateUrl('https://admin.example.de').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://superadmin.example.de').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://example.de/wp-admin').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://example.de/admin/login').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('http://portal.example.de').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://user:pass@portal.example.de').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://localhost:3000').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://127.0.0.1').valid).toBe(false);
    expect(isForbiddenAdminOrPrivateUrl('https://169.254.169.254/latest/meta-data').valid).toBe(false);
  });

  it('projects ONLY strict allowlisted public fields and never leaks internal metadata or unapproved assets', () => {
    const rec = makeApprovedRecord({
      companyLogo: '/uploads/showcase/logo-1.webp',
      logoApproved: false,
      previewImage: '/uploads/showcase/shot-1.webp',
      screenshotApproved: false,
      reviewNote: 'CONFIDENTIAL internal note',
      lastDomainNote: 'Internal HTTP trace',
    });

    const pub = toPublicReference(rec);
    expect(pub).not.toBeNull();
    expect(pub?.companyLogo).toBeNull();
    expect(pub?.previewImage).toBeNull();

    const serialized = JSON.stringify(pub);
    expect(serialized).not.toContain(rec.id);
    expect(serialized).not.toContain('CONFIDENTIAL');
    expect(serialized).not.toContain('Internal HTTP trace');
    expect(serialized).not.toContain('publicationApprovedAt');
    expect(serialized).not.toContain('reviewNote');

    // When approved, safe local asset paths appear
    const approvedAssets = toPublicReference({
      ...rec,
      logoApproved: true,
      screenshotApproved: true,
    });
    expect(approvedAssets?.companyLogo).toBe('/uploads/showcase/logo-1.webp');
    expect(approvedAssets?.previewImage).toBe('/uploads/showcase/shot-1.webp');
  });

  it('separates internal projects, deduplicates businesses, and computes verified public statistics accurately', () => {
    const records: ShowcaseReferenceRecord[] = [
      makeApprovedRecord({
        companyName: 'Alpha Tuning',
        publicCustomerUrl: 'https://portal.alphatuning.de',
        integrationType: 'FULL_WHITE_LABEL',
        countryCode: 'DE',
      }),
      // Duplicate of Alpha Tuning should NOT double-count
      makeApprovedRecord({
        companyName: 'Alpha Tuning',
        publicCustomerUrl: 'https://portal.alphatuning.de',
        integrationType: 'FULL_WHITE_LABEL',
        countryCode: 'DE',
      }),
      makeApprovedRecord({
        companyName: 'Beta API Platform',
        publicCustomerUrl: 'https://beta-ecu.com',
        integrationType: 'API_ONLY',
        countryCode: 'FR',
      }),
      makeApprovedRecord({
        companyName: 'Gamma Hybrid',
        publicCustomerUrl: 'https://gamma-tuning.at',
        integrationType: 'HYBRID',
        countryCode: 'AT',
      }),
      // Internal project must NOT be counted as independent customer
      makeApprovedRecord({
        companyName: 'Tuner Portal',
        publicCustomerUrl: 'https://customer.tunerportal.com',
        integrationType: 'INTERNAL_PROJECT',
        isInternalProject: true,
        countryCode: 'LU',
      }),
      // Test environment must be excluded everywhere
      makeApprovedRecord({
        companyName: 'AK Test',
        publicCustomerUrl: 'https://test.aktuning.com',
        integrationType: 'FULL_WHITE_LABEL',
        isTestEnvironment: true,
        countryCode: 'DE',
      }),
    ];

    const stats = computePublicStats(records);
    expect(stats.totalIndependentBusinesses).toBe(3);
    expect(stats.fullWhiteLabelCount).toBe(1);
    expect(stats.apiOnlyCount).toBe(1);
    expect(stats.hybridCount).toBe(1);
    expect(stats.internalShowcaseCount).toBe(1);
    expect(stats.countriesRepresented).toBe(3);

    const summary = computeAdminSummary(records);
    expect(summary.testEnvironments).toBe(1);
    expect(summary.internalProjects).toBe(1);
  });

  it('blocks SSRF / private IP ranges in domain checker helper', () => {
    expect(isPrivateIpAddress('127.0.0.1')).toBe(true);
    expect(isPrivateIpAddress('10.0.0.5')).toBe(true);
    expect(isPrivateIpAddress('172.16.0.1')).toBe(true);
    expect(isPrivateIpAddress('192.168.1.10')).toBe(true);
    expect(isPrivateIpAddress('169.254.169.254')).toBe(true);
    expect(isPrivateIpAddress('::1')).toBe(true);
    expect(isPrivateIpAddress('fe80::1')).toBe(true);
    expect(isPrivateIpAddress('::ffff:127.0.0.1')).toBe(true);
    expect(isPrivateIpAddress('8.8.8.8')).toBe(false);
    expect(isPrivateIpAddress('134.255.252.73')).toBe(false);
  });

  describe('Admin HMAC session authentication', () => {
    const prevToken = process.env.SHOWCASE_ADMIN_TOKEN;
    beforeEach(() => {
      process.env.SHOWCASE_ADMIN_TOKEN = 'test-showcase-admin-secret-token-2026';
    });
    afterEach(() => {
      if (prevToken === undefined) delete process.env.SHOWCASE_ADMIN_TOKEN;
      else process.env.SHOWCASE_ADMIN_TOKEN = prevToken;
    });

    it('validates passphrase and signs/verifies HttpOnly session tokens safely', () => {
      expect(verifyAdminPassphrase('wrong-pass')).toBe(false);
      expect(verifyAdminPassphrase('test-showcase-admin-secret-token-2026')).toBe(true);

      const cookie = createAdminSessionCookieValue();
      expect(cookie).not.toBeNull();
      expect(verifyAdminSessionCookieValue(cookie!.value)).toBe(true);
      expect(verifyAdminSessionCookieValue(cookie!.value + 'tampered')).toBe(false);
      expect(verifyAdminSessionCookieValue(undefined)).toBe(false);
    });
  });

  it('has complete Showcase translations across all 12 supported locales', () => {
    const messagesDir = path.join(process.cwd(), 'messages');
    const enJson = JSON.parse(fs.readFileSync(path.join(messagesDir, 'en.json'), 'utf-8'));
    const enKeys = Object.keys(enJson.Showcase || {});
    expect(enKeys.length).toBeGreaterThanOrEqual(140);

    for (const locale of ACTIVE_LOCALES) {
      const json = JSON.parse(fs.readFileSync(path.join(messagesDir, `${locale}.json`), 'utf-8'));
      expect(json.Showcase, `Missing Showcase namespace in ${locale}.json`).toBeDefined();
      for (const key of enKeys) {
        expect(
          typeof json.Showcase[key] === 'string' && json.Showcase[key].trim().length > 0,
          `Missing key Showcase.${key} in ${locale}.json`
        ).toBe(true);
      }
    }
  });

  it('stores all candidate and approved references cleanly on disk with strict publication hygiene', () => {
    const filePath = path.join(process.cwd(), 'data', 'showcase', 'references.json');
    expect(fs.existsSync(filePath)).toBe(true);
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as ShowcaseReferenceRecord[];
    expect(parsed.length).toBeGreaterThanOrEqual(32);

    // Every published record on disk MUST pass every strict publication rule
    for (const r of parsed) {
      if (r.isPublished) {
        expect(isEligibleForPublicDisplay(r)).toBe(true);
      }
      if (r.integrationType === 'UNCLASSIFIED' || r.isTestEnvironment) {
        expect(r.isPublished).toBe(false);
        expect(toPublicReference(r)).toBeNull();
      }
    }
    expect(os.tmpdir()).toBeTruthy();
  });

  it('provides exactly 71 anonymized online systems with exact country counts and zero real customer names/URLs', () => {
    expect(ANONYMIZED_SYSTEMS).toHaveLength(71);
    expect(ANONYMIZED_SYSTEM_STATS.totalOnline).toBe(71);
    expect(ANONYMIZED_SYSTEM_STATS.fullWhiteLabel).toBeGreaterThan(0);
    expect(ANONYMIZED_SYSTEM_STATS.apiOnly).toBeGreaterThan(0);
    expect(ANONYMIZED_SYSTEM_STATS.dynoConfigurator).toBeGreaterThan(0);
    expect(ANONYMIZED_SYSTEM_STATS.hybrid).toBeGreaterThan(0);

    const byIso = new Map(ANONYMIZED_COUNTRY_COUNTS.map((c) => [c.code, c.count]));
    expect(byIso.get('DE')).toBe(7);
    expect(byIso.get('FR')).toBe(5);
    expect(byIso.get('GB')).toBe(5);
    expect(byIso.get('IT')).toBe(5);
    expect(byIso.get('US')).toBe(5);
    expect(byIso.get('NL')).toBe(4);
    expect(byIso.get('PL')).toBe(4);
    expect(byIso.get('ES')).toBe(4);
    expect(byIso.get('AT')).toBe(3);
    expect(byIso.get('CH')).toBe(3);
    expect(byIso.get('BE')).toBe(2);
    expect(byIso.get('LU')).toBe(2);

    const serialized = JSON.stringify(ANONYMIZED_SYSTEMS).toLowerCase();
    for (const forbidden of [
      'vitronic',
      'deepflash',
      'chipfiles24',
      'asconet',
      'chiptuning24',
      'tunex',
      'ecubit',
      'mdhperformance',
      'obdanywhere',
      'ecufile',
      'http://',
      'https://',
    ]) {
      expect(serialized).not.toContain(forbidden);
    }
  });
});
