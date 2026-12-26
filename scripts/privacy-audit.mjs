#!/usr/bin/env node
/**
 * PHASE 26 — Automated Customer Privacy & Leakage Audit (`npm run privacy:audit`).
 *
 * Scans public application code, translations, and documentation to verify that
 * ZERO confidential customer names, customer domains, admin domains, or invented
 * customer statistics leak into public output or public documentation.
 *
 * Output contains aggregate pass/fail diagnostics ONLY (never prints protected names/domains).
 */
import fs from 'fs/promises';
import path from 'path';

const ROOT = process.cwd();
const STORE_PATH = path.join(ROOT, 'data', 'showcase', 'references.json');
const SETTINGS_PATH = path.join(ROOT, 'data', 'showcase', 'settings.json');

// Explicitly authorized company-owned / parent domains allowed in designated reference sections
const ALLOWED_OWN_OR_AUTHORIZED_DOMAINS = new Set([
  'tunerportal.com',
  'customer.tunerportal.com',
  'ecufile.eu',
  'portal.ecufile.eu',
  'www.ecufile.eu',
  'deepxclusive.com',
  'www.deepxclusive.com',
  'tunerfiles.eu',
  'www.tunerfiles.eu',
  'customer.tunerfiles.eu',
]);

async function walkFiles(dir, exts) {
  const results = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '__tests__') continue;
      results.push(...(await walkFiles(full, exts)));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

async function main() {
  const errors = [];
  const checks = [];

  // 1. Verify store records enforce privacy-first defaults and contain zero admin.* domains
  const records = JSON.parse(await fs.readFile(STORE_PATH, 'utf-8'));
  let unauthorizedNamedCount = 0;
  let forbiddenAdminUrlCount = 0;
  const protectedDomains = new Set();

  for (const rec of records) {
    const urlStr = String(rec.publicCustomerUrl || '');
    let host = '';
    try {
      host = new URL(urlStr).hostname.toLowerCase();
    } catch {
      forbiddenAdminUrlCount += 1;
    }

    if (
      host.startsWith('admin.') ||
      host.startsWith('superadmin.') ||
      host.startsWith('backoffice.') ||
      /\/admin(\/|$)/i.test(urlStr)
    ) {
      forbiddenAdminUrlCount += 1;
    }

    if (rec.publicationMode === 'PUBLIC_PARTNER' && !rec.namedPublicationApproved) {
      unauthorizedNamedCount += 1;
    }

    if (
      rec.publicationMode !== 'PUBLIC_PARTNER' &&
      rec.publicationMode !== 'OWN_PROJECT' &&
      host &&
      !ALLOWED_OWN_OR_AUTHORIZED_DOMAINS.has(host)
    ) {
      protectedDomains.add(host);
    }
  }

  checks.push({
    name: 'No unauthorized PUBLIC_PARTNER records',
    passed: unauthorizedNamedCount === 0,
    detail: `violations=${unauthorizedNamedCount}`,
  });
  if (unauthorizedNamedCount > 0) errors.push('Found PUBLIC_PARTNER without namedPublicationApproved.');

  checks.push({
    name: 'No admin/backoffice URLs in reference store',
    passed: forbiddenAdminUrlCount === 0,
    detail: `violations=${forbiddenAdminUrlCount}`,
  });
  if (forbiddenAdminUrlCount > 0) errors.push('Found forbidden admin URL in reference store.');

  // 2. Verify privacy settings enforce minimum aggregation threshold >= 5
  const settings = JSON.parse(await fs.readFile(SETTINGS_PATH, 'utf-8'));
  const thresholdOk = Number(settings.minAggregationThreshold) >= 5;
  checks.push({
    name: 'Minimum aggregation threshold >= 5',
    passed: thresholdOk,
    detail: `threshold=${settings.minAggregationThreshold}`,
  });
  if (!thresholdOk) errors.push('minAggregationThreshold must be >= 5.');

  // 3. Verify removed fabricated data module does not exist
  let fabricatedExists = false;
  try {
    await fs.access(path.join(ROOT, 'src', 'data', 'anonymizedSystems.ts'));
    fabricatedExists = true;
  } catch {
    fabricatedExists = false;
  }
  checks.push({
    name: 'No fabricated anonymizedSystems data file',
    passed: !fabricatedExists,
    detail: fabricatedExists ? 'FOUND' : 'ABSENT',
  });
  if (fabricatedExists) errors.push('src/data/anonymizedSystems.ts must not exist.');

  // 4. Scan public-facing UI, API routes, translations, and docs for confidential customer domains
  const scanRoots = [
    path.join(ROOT, 'src', 'app'),
    path.join(ROOT, 'src', 'components'),
    path.join(ROOT, 'messages'),
    path.join(ROOT, 'docs', 'showcase'),
  ];
  const files = [];
  for (const dir of scanRoots) {
    files.push(...(await walkFiles(dir, ['.ts', '.tsx', '.json', '.md'])));
  }

  let leakedFileCount = 0;
  const leakedFiles = [];
  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const content = (await fs.readFile(file, 'utf-8')).toLowerCase();
    let hit = false;
    for (const domain of protectedDomains) {
      if (content.includes(domain)) {
        hit = true;
        break;
      }
    }
    if (hit) {
      leakedFileCount += 1;
      leakedFiles.push(rel);
    }
  }

  checks.push({
    name: 'Zero protected customer domains in public UI/i18n/docs',
    passed: leakedFileCount === 0,
    detail: leakedFileCount === 0 ? `scanned=${files.length} files` : `leakedFiles=${leakedFiles.join(', ')}`,
  });
  if (leakedFileCount > 0) {
    errors.push(`Protected customer domains found in: ${leakedFiles.join(', ')}`);
  }

  // 5. Verify no poaching / Abwerbung wording or hardcoded 71-portal statistics remain
  const FORBIDDEN_MARKETING_PATTERNS = [
    /poaching/i,
    /abwerbung/i,
    /TOTAL_ONLINE_PORTALS/,
    /PORTAL_MAP_PINS/,
    /PORTAL_COUNTRY_STATS/,
  ];
  const wordingHits = [];
  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const content = await fs.readFile(file, 'utf-8');
    if (FORBIDDEN_MARKETING_PATTERNS.some((re) => re.test(content))) {
      wordingHits.push(rel);
    }
  }
  checks.push({
    name: 'Zero poaching wording or hardcoded map portal counts',
    passed: wordingHits.length === 0,
    detail: wordingHits.length === 0 ? 'clean' : `hits=${wordingHits.join(', ')}`,
  });
  if (wordingHits.length > 0) {
    errors.push(`Forbidden legacy wording/hardcoded stats found in: ${wordingHits.join(', ')}`);
  }

  // 6. Verify public showcase API uses strict server-side allowlist projection
  const publicApiSrc = await fs.readFile(
    path.join(ROOT, 'src', 'app', 'api', 'showcase', 'route.ts'),
    'utf-8'
  );
  const apiSafe =
    publicApiSrc.includes('getPublicShowcaseData') && !publicApiSrc.includes('listAdminReferences');
  checks.push({
    name: 'Public API uses allowlisted getPublicShowcaseData only',
    passed: apiSafe,
    detail: apiSafe ? 'ok' : 'unsafe',
  });
  if (!apiSafe) errors.push('Public API route must only call getPublicShowcaseData.');

  console.log(
    JSON.stringify(
      {
        status: errors.length === 0 ? 'PASS' : 'FAIL',
        totalRecordsAudited: records.length,
        protectedDomainCountChecked: protectedDomains.size,
        checks,
      },
      null,
      2
    )
  );

  if (errors.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
