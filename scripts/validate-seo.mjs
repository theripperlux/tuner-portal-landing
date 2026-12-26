#!/usr/bin/env node
/**
 * PHASE 27 — Automated Technical SEO & i18n Regression Validator (`npm run seo:validate`).
 */
import fs from 'fs/promises';
import path from 'path';

const ROOT = process.cwd();
const LOCALES = ['en', 'de', 'fr', 'es', 'it', 'nl', 'ar', 'zh', 'no', 'pt', 'ru', 'sv'];

async function main() {
  const errors = [];
  const checks = [];

  // 1. Validate all 12 locale Showcase bundles for parity & unique localized SEO tags
  const enMessages = JSON.parse(
    await fs.readFile(path.join(ROOT, 'messages', 'en.json'), 'utf-8')
  );
  const enKeys = Object.keys(enMessages.Showcase || {}).sort();
  const seenTitles = new Map();
  const seenDescriptions = new Map();

  for (const loc of LOCALES) {
    const data = JSON.parse(
      await fs.readFile(path.join(ROOT, 'messages', `${loc}.json`), 'utf-8')
    );
    const sc = data.Showcase || {};
    const keys = Object.keys(sc).sort();
    const missing = enKeys.filter((k) => !keys.includes(k));
    if (missing.length > 0) {
      errors.push(`Locale ${loc} missing Showcase keys: ${missing.slice(0, 5).join(', ')}`);
    }

    if (!sc.metaTitle || sc.metaTitle.length < 20 || sc.metaTitle.length > 75) {
      errors.push(`Locale ${loc} metaTitle out of optimal length range (${sc.metaTitle?.length}).`);
    }
    const minDescLen = loc === 'zh' ? 35 : 70;
    if (!sc.metaDescription || sc.metaDescription.length < minDescLen || sc.metaDescription.length > 220) {
      errors.push(`Locale ${loc} metaDescription out of optimal length range.`);
    }
    if (!sc.heroTitle || sc.heroTitle.length < 15) {
      errors.push(`Locale ${loc} missing valid H1 heroTitle.`);
    }

    if (loc !== 'en') {
      if (sc.metaTitle === enMessages.Showcase.metaTitle) {
        errors.push(`Locale ${loc} metaTitle falls back to English.`);
      }
      if (sc.metaDescription === enMessages.Showcase.metaDescription) {
        errors.push(`Locale ${loc} metaDescription falls back to English.`);
      }
      if (sc.heroTitle === enMessages.Showcase.heroTitle) {
        errors.push(`Locale ${loc} heroTitle falls back to English.`);
      }
    }

    if (seenTitles.has(sc.metaTitle)) {
      errors.push(`Duplicate metaTitle between ${seenTitles.get(sc.metaTitle)} and ${loc}.`);
    }
    seenTitles.set(sc.metaTitle, loc);

    if (seenDescriptions.has(sc.metaDescription)) {
      errors.push(
        `Duplicate metaDescription between ${seenDescriptions.get(sc.metaDescription)} and ${loc}.`
      );
    }
    seenDescriptions.set(sc.metaDescription, loc);
  }

  checks.push({
    name: 'All 12 locales have complete Showcase parity and unique localized SEO metadata',
    passed: errors.length === 0,
    detail: `locales=${LOCALES.length}, keysPerLocale=${enKeys.length}`,
  });

  // 2. Verify showcase page metadata, canonical path, OG image, H1, JSON-LD, and no noindex
  const pageSrc = await fs.readFile(
    path.join(ROOT, 'src', 'app', '[locale]', 'powered-by-tunerportal', 'page.tsx'),
    'utf-8'
  );
  const pageChecks = [
    ['Canonical path preserved (/powered-by-tunerportal)', pageSrc.includes("path: '/powered-by-tunerportal'")],
    ['Dedicated OG image wired (/api/og/showcase)', pageSrc.includes('/api/og/showcase?locale=')],
    ['CollectionPage structured data present', pageSrc.includes("'@type': 'CollectionPage'")],
    ['BreadcrumbList structured data present', pageSrc.includes('buildBreadcrumbSchema')],
    ['No unexpected noIndex on showcase page', !pageSrc.includes('noIndex: true')],
    ['Exactly one primary H1 tag', (pageSrc.match(/<h1[\s>]/g) || []).length === 1],
  ];

  for (const [label, ok] of pageChecks) {
    checks.push({ name: label, passed: ok });
    if (!ok) errors.push(`Showcase page SEO check failed: ${label}`);
  }

  // 3. Verify dedicated OG image route exists
  let ogRouteOk = false;
  try {
    const ogSrc = await fs.readFile(
      path.join(ROOT, 'src', 'app', 'api', 'og', 'showcase', 'route.tsx'),
      'utf-8'
    );
    ogRouteOk = ogSrc.includes('1200') && ogSrc.includes('630') && ogSrc.includes('Powered by TunerPortal');
  } catch {
    ogRouteOk = false;
  }
  checks.push({ name: 'Dedicated 1200x630 Showcase OG image route exists', passed: ogRouteOk });
  if (!ogRouteOk) errors.push('Missing or invalid 1200x630 /api/og/showcase route.');

  // 4. Verify sitemap & robots configuration
  const sitemapSrc = await fs.readFile(path.join(ROOT, 'src', 'app', 'sitemap.ts'), 'utf-8');
  const robotsSrc = await fs.readFile(path.join(ROOT, 'src', 'app', 'robots.ts'), 'utf-8');
  const sitemapOk = sitemapSrc.includes("'/powered-by-tunerportal'") && sitemapSrc.includes("'x-default'");
  const robotsOk = robotsSrc.includes('/admin/') && robotsSrc.includes('/api/admin/');
  checks.push({ name: 'Sitemap includes /powered-by-tunerportal with x-default hreflang', passed: sitemapOk });
  checks.push({ name: 'Robots blocks admin and admin API routes', passed: robotsOk });
  if (!sitemapOk) errors.push('Sitemap missing /powered-by-tunerportal or x-default.');
  if (!robotsOk) errors.push('Robots missing admin disallow rules.');

  console.log(
    JSON.stringify(
      {
        status: errors.length === 0 ? 'PASS' : 'FAIL',
        checks,
        errors,
      },
      null,
      2
    )
  );

  if (errors.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
