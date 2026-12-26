#!/usr/bin/env node
/**
 * PHASE 6 & 10 — Complete Sitemap & Live/Local HTML Technical SEO Auditor.
 *
 * Usage:
 *   node scripts/seo-audit.mjs --base-url https://tunerportal.com --out docs/seo/seo-before-results.json
 *   node scripts/seo-audit.mjs --base-url http://127.0.0.1:3010 --canonical-origin https://tunerportal.com --out seo-validation-results.json
 *   node scripts/seo-audit.mjs --base-url http://127.0.0.1:3010 --canonical-origin https://tunerportal.com --fail-on-error
 */
import fs from 'fs/promises';
import path from 'path';

function parseArgs(argv) {
  const args = {
    baseUrl: 'https://tunerportal.com',
    canonicalOrigin: 'https://tunerportal.com',
    out: null,
    concurrency: 12,
    failOnError: false,
    onlyCanonical: false,
    limit: 0,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--base-url' && argv[i + 1]) args.baseUrl = argv[++i].replace(/\/+$/, '');
    else if (a === '--canonical-origin' && argv[i + 1])
      args.canonicalOrigin = argv[++i].replace(/\/+$/, '');
    else if (a === '--out' && argv[i + 1]) args.out = argv[++i];
    else if (a === '--concurrency' && argv[i + 1]) args.concurrency = Math.max(1, Number(argv[++i]) || 12);
    else if (a === '--limit' && argv[i + 1]) args.limit = Math.max(0, Number(argv[++i]) || 0);
    else if (a === '--fail-on-error') args.failOnError = true;
    else if (a === '--only-canonical') args.onlyCanonical = true;
  }
  return args;
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function extractAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = tag.match(re);
  return m ? decodeHtmlEntities(m[1] ?? m[2] ?? '') : '';
}

function parseHeadAndBody(html) {
  const htmlTag = (html.match(/<html\b[^>]*>/i) || [''])[0];
  const htmlLang = extractAttr(htmlTag, 'lang');
  const htmlDir = extractAttr(htmlTag, 'dir');

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';

  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  const canonicals = [];
  const hreflangs = [];
  for (const tag of linkTags) {
    const rel = extractAttr(tag, 'rel').toLowerCase();
    const href = extractAttr(tag, 'href');
    if (rel.split(/\s+/).includes('canonical') && href) {
      canonicals.push(href);
    }
    if (rel.split(/\s+/).includes('alternate')) {
      const hl = extractAttr(tag, 'hreflang');
      if (hl && href) {
        hreflangs.push({ hreflang: hl, href });
      }
    }
  }

  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  let description = '';
  let robots = '';
  let ogUrl = '';
  let ogTitle = '';
  let ogDescription = '';
  let ogImage = '';
  let ogLocale = '';
  let twitterCard = '';
  for (const tag of metaTags) {
    const name = extractAttr(tag, 'name').toLowerCase();
    const prop = extractAttr(tag, 'property').toLowerCase();
    const content = extractAttr(tag, 'content');
    if (name === 'description') description = content;
    else if (name === 'robots') robots = content;
    else if (name === 'twitter:card') twitterCard = content;
    else if (prop === 'og:url') ogUrl = content;
    else if (prop === 'og:title') ogTitle = content;
    else if (prop === 'og:description') ogDescription = content;
    else if (prop === 'og:image') ogImage = content;
    else if (prop === 'og:locale') ogLocale = content;
  }

  const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];

  // Extract internal same-origin <a href="..."> paths for 404 checking
  const internalLinks = new Set();
  const aTags = html.match(/<a\b[^>]*>/gi) || [];
  for (const tag of aTags) {
    const rawHref = extractAttr(tag, 'href');
    if (!rawHref || rawHref.startsWith('#') || /^(mailto:|tel:|javascript:|data:)/i.test(rawHref)) {
      continue;
    }
    let cleanPath = null;
    if (rawHref.startsWith('/') && !rawHref.startsWith('//')) {
      cleanPath = rawHref.split('#')[0].split('?')[0];
    } else if (/^https?:\/\/tunerportal\.com(\/|$)/i.test(rawHref)) {
      try {
        cleanPath = new URL(rawHref).pathname;
      } catch {
        cleanPath = null;
      }
    }
    if (!cleanPath || cleanPath === '/' || cleanPath.startsWith('/_next/') || cleanPath.startsWith('/api/')) {
      continue;
    }
    // Skip static asset downloads (pdf, png, jpg, svg, zip, ico, webp, xml, json)
    if (/\.(png|jpe?g|webp|svg|ico|pdf|zip|xml|json|txt|css|js|woff2?)$/i.test(cleanPath)) {
      continue;
    }
    internalLinks.add(cleanPath.replace(/\/+$/, '') || '/');
  }

  const jsonLdMatches = html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  let validJsonLdCount = 0;
  let invalidJsonLdCount = 0;
  for (const block of jsonLdMatches) {
    const inner = block.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '').trim();
    try {
      JSON.parse(inner);
      validJsonLdCount += 1;
    } catch {
      invalidJsonLdCount += 1;
    }
  }

  return {
    htmlLang,
    htmlDir,
    title,
    description,
    canonicals,
    hreflangs,
    robots,
    ogUrl,
    ogTitle,
    ogDescription,
    ogImage,
    ogLocale,
    twitterCard,
    h1Count: h1Matches.length,
    internalLinks: Array.from(internalLinks),
    validJsonLdCount,
    invalidJsonLdCount,
  };
}

function parseSitemapUrls(xml) {
  const urls = [];
  const locRe = /<loc>([\s\S]*?)<\/loc>/gi;
  let m;
  while ((m = locRe.exec(xml)) !== null) {
    const u = decodeHtmlEntities(m[1]).trim();
    if (u) urls.push(u);
  }
  return urls;
}

async function fetchWithTimeout(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'TunerPortal-SEO-Audit/1.0',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function auditUrl(sitemapUrl, baseUrl, canonicalOrigin) {
  const parsed = new URL(sitemapUrl);
  const routePath = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, '');
  const fetchTarget = `${baseUrl}${routePath || '/'}`;
  const expectedCanonical = `${canonicalOrigin}${routePath}`;
  const localeMatch = routePath.match(/^\/([a-z]{2})(\/|$)/);
  const expectedLocale = localeMatch ? localeMatch[1] : null;
  const homepageCanonical = expectedLocale ? `${canonicalOrigin}/${expectedLocale}` : canonicalOrigin;
  const isSubpage = Boolean(expectedLocale && routePath !== `/${expectedLocale}`);

  try {
    const res = await fetchWithTimeout(fetchTarget);
    const status = res.status;
    const xRobotsTag = res.headers.get('x-robots-tag') || '';
    const finalParsed = new URL(res.url);
    const finalPath = finalParsed.pathname === '/' ? '' : finalParsed.pathname.replace(/\/+$/, '');
    const redirected = finalPath !== routePath;

    const html = await res.text();
    const meta = parseHeadAndBody(html);

    const canonicalCount = meta.canonicals.length;
    const canonicalUrl = meta.canonicals[0] || null;
    const isNoIndex =
      /\bnoindex\b/i.test(meta.robots) || /\bnoindex\b/i.test(xRobotsTag);

    const canonicalMatchesSelf = canonicalUrl === expectedCanonical;
    const inheritsHomepageCanonical =
      isSubpage && canonicalUrl === homepageCanonical;

    const selfHreflang = expectedLocale
      ? meta.hreflangs.find((h) => h.hreflang.toLowerCase() === expectedLocale)
      : null;
    const hreflangMatchesSelf =
      !expectedLocale ||
      meta.hreflangs.length === 0 ||
      Boolean(selfHreflang && selfHreflang.href === expectedCanonical);

    const hreflangInheritsHomepage =
      isSubpage &&
      meta.hreflangs.length > 0 &&
      Boolean(selfHreflang && selfHreflang.href === homepageCanonical);

    const ogUrlMatchesCanonical = !meta.ogUrl || meta.ogUrl === expectedCanonical;

    const issues = [];
    if (status !== 200) issues.push(`HTTP_${status}`);
    if (redirected) issues.push('REDIRECTED');
    if (isNoIndex) issues.push('UNEXPECTED_NOINDEX');
    if (canonicalCount === 0) issues.push('MISSING_CANONICAL');
    if (canonicalCount > 1) issues.push('DUPLICATE_CANONICAL');
    if (canonicalCount === 1 && !canonicalMatchesSelf) {
      issues.push(inheritsHomepageCanonical ? 'INHERITED_HOMEPAGE_CANONICAL' : 'CANONICAL_MISMATCH');
    }
    if (hreflangInheritsHomepage) issues.push('INHERITED_HOMEPAGE_HREFLANG');
    else if (!hreflangMatchesSelf) issues.push('HREFLANG_MISMATCH');
    if (meta.ogUrl && !ogUrlMatchesCanonical) issues.push('OG_URL_MISMATCH');
    if (!meta.title) issues.push('MISSING_TITLE');
    if (!meta.description) issues.push('MISSING_DESCRIPTION');
    if (meta.h1Count === 0) issues.push('MISSING_H1');
    if (meta.h1Count > 1) issues.push('MULTIPLE_H1');
    if (meta.invalidJsonLdCount > 0) issues.push('INVALID_JSON_LD');
    if (expectedLocale && meta.htmlLang && meta.htmlLang.toLowerCase() !== expectedLocale) {
      issues.push('HTML_LANG_MISMATCH');
    }

    return {
      requestedUrl: sitemapUrl,
      finalUrl: `${canonicalOrigin}${finalPath}`,
      routePath,
      expectedLocale,
      expectedCanonical,
      status,
      redirected,
      canonicalUrl,
      canonicalCount,
      inheritsHomepageCanonical,
      title: meta.title,
      description: meta.description,
      robots: meta.robots,
      xRobotsTag,
      indexable: status === 200 && !isNoIndex,
      h1Count: meta.h1Count,
      htmlLang: meta.htmlLang,
      htmlDir: meta.htmlDir,
      hreflangCount: meta.hreflangs.length,
      selfHreflang: selfHreflang?.href || null,
      hreflangInheritsHomepage,
      ogUrl: meta.ogUrl,
      ogImage: meta.ogImage,
      ogLocale: meta.ogLocale,
      validJsonLdCount: meta.validJsonLdCount,
      invalidJsonLdCount: meta.invalidJsonLdCount,
      _internalLinks: meta.internalLinks,
      issues,
      fetchError: null,
    };
  } catch (err) {
    return {
      requestedUrl: sitemapUrl,
      finalUrl: null,
      routePath,
      expectedLocale,
      expectedCanonical,
      status: 0,
      redirected: false,
      canonicalUrl: null,
      canonicalCount: 0,
      inheritsHomepageCanonical: false,
      title: '',
      description: '',
      robots: '',
      xRobotsTag: '',
      indexable: false,
      h1Count: 0,
      htmlLang: '',
      htmlDir: '',
      hreflangCount: 0,
      selfHreflang: null,
      hreflangInheritsHomepage: false,
      ogUrl: '',
      ogImage: '',
      ogLocale: '',
      validJsonLdCount: 0,
      invalidJsonLdCount: 0,
      issues: ['FETCH_ERROR'],
      fetchError: err instanceof Error ? err.message : String(err),
    };
  }
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}

async function main() {
  const args = parseArgs(process.argv);
  const sitemapRes = await fetchWithTimeout(`${args.baseUrl}/sitemap.xml`, 20000);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch ${args.baseUrl}/sitemap.xml (HTTP ${sitemapRes.status})`);
  }
  const xml = await sitemapRes.text();
  const allUrls = parseSitemapUrls(xml);
  const uniqueUrls = Array.from(new Set(allUrls));
  const duplicateSitemapEntries = allUrls.length - uniqueUrls.length;

  const targetUrls = args.limit > 0 ? uniqueUrls.slice(0, args.limit) : uniqueUrls;
  const rows = await runPool(targetUrls, args.concurrency, (u) =>
    auditUrl(u, args.baseUrl, args.canonicalOrigin)
  );

  // Compute duplicate Meta Titles & Descriptions within each locale
  // AND cross-locale identical Meta Titles (catches untranslated EN fallbacks across languages).
  const titleMap = new Map();
  const crossLocaleTitleMap = new Map();
  const descMap = new Map();
  const internalLinkSources = new Map();
  for (const r of rows) {
    if (r.status !== 200) continue;
    const tKey = `${r.expectedLocale || 'root'}|${r.title}`;
    if (r.title) {
      if (!titleMap.has(tKey)) titleMap.set(tKey, []);
      titleMap.get(tKey).push(r.routePath);

      if (!crossLocaleTitleMap.has(r.title)) crossLocaleTitleMap.set(r.title, []);
      crossLocaleTitleMap.get(r.title).push(r.routePath);
    }
    const dKey = `${r.expectedLocale || 'root'}|${r.description}`;
    if (r.description) {
      if (!descMap.has(dKey)) descMap.set(dKey, []);
      descMap.get(dKey).push(r.routePath);
    }
    if (Array.isArray(r._internalLinks)) {
      for (const href of r._internalLinks) {
        if (!internalLinkSources.has(href)) internalLinkSources.set(href, []);
        const sources = internalLinkSources.get(href);
        if (sources.length < 5) sources.push(r.routePath);
      }
      delete r._internalLinks;
    }
  }

  const duplicateTitleGroups = Array.from(titleMap.entries())
    .filter(([, paths]) => paths.length > 1)
    .map(([key, paths]) => ({ key, count: paths.length, samplePaths: paths.slice(0, 8) }));

  const crossLocaleDuplicateTitleGroups = Array.from(crossLocaleTitleMap.entries())
    .filter(([, paths]) => paths.length > 1)
    .map(([title, paths]) => ({ title, count: paths.length, samplePaths: paths.slice(0, 8) }));

  const duplicateDescriptionGroups = Array.from(descMap.entries())
    .filter(([, paths]) => paths.length > 1)
    .map(([key, paths]) => ({ key, count: paths.length, samplePaths: paths.slice(0, 8) }));

  // Verify every unique internal link not already confirmed HTTP 200 in sitemap rows
  const checked200Paths = new Set(rows.filter((r) => r.status === 200).map((r) => r.routePath));
  const extraInternalPaths = Array.from(internalLinkSources.keys()).filter(
    (p) => !checked200Paths.has(p)
  );
  const extraLinkChecks = await runPool(extraInternalPaths, args.concurrency, async (p) => {
    try {
      const res = await fetchWithTimeout(`${args.baseUrl}${p}`, 10000);
      return { path: p, status: res.status, sources: internalLinkSources.get(p) || [] };
    } catch (err) {
      return {
        path: p,
        status: 0,
        error: err instanceof Error ? err.message : String(err),
        sources: internalLinkSources.get(p) || [],
      };
    }
  });
  const brokenInternalLinks = extraLinkChecks.filter((c) => c.status === 0 || c.status >= 400);

  const checkedOk = rows.filter((r) => !r.fetchError);
  const fetchFailures = rows.filter((r) => Boolean(r.fetchError));
  const brokenUrls = rows.filter((r) => r.status !== 200 && !r.fetchError);
  const redirectedUrls = rows.filter((r) => r.redirected);
  const missingCanonical = rows.filter((r) => r.status === 200 && r.canonicalCount === 0);
  const duplicateCanonical = rows.filter((r) => r.status === 200 && r.canonicalCount > 1);
  const inheritedHomepageCanonical = rows.filter((r) => r.inheritsHomepageCanonical);
  const wrongCanonical = rows.filter(
    (r) => r.status === 200 && r.canonicalCount === 1 && r.canonicalUrl !== r.expectedCanonical
  );
  const wrongHreflang = rows.filter(
    (r) =>
      r.issues.includes('INHERITED_HOMEPAGE_HREFLANG') ||
      r.issues.includes('HREFLANG_MISMATCH')
  );
  const wrongOgUrl = rows.filter((r) => r.issues.includes('OG_URL_MISMATCH'));
  const unexpectedNoindex = rows.filter((r) => r.issues.includes('UNEXPECTED_NOINDEX'));
  const missingH1 = rows.filter((r) => r.status === 200 && r.h1Count === 0);
  const multipleH1 = rows.filter((r) => r.status === 200 && r.h1Count > 1);
  const invalidJsonLd = rows.filter((r) => r.invalidJsonLdCount > 0);

  // Group canonical errors by route pattern (stripping leading /{locale})
  const affectedPatternCounts = {};
  for (const r of wrongCanonical) {
    const pattern = r.routePath.replace(/^\/[a-z]{2}(?=\/|$)/, '/[locale]');
    affectedPatternCounts[pattern] = (affectedPatternCounts[pattern] || 0) + 1;
  }

  const summary = {
    auditedAt: new Date().toISOString(),
    baseUrl: args.baseUrl,
    canonicalOrigin: args.canonicalOrigin,
    totalSitemapUrls: allUrls.length,
    uniqueSitemapUrls: uniqueUrls.length,
    duplicateSitemapEntries,
    totalChecked: checkedOk.length,
    totalUnchecked: fetchFailures.length,
    brokenUrlsCount: brokenUrls.length,
    redirectedUrlsCount: redirectedUrls.length,
    incorrectCanonicalCount: wrongCanonical.length,
    inheritedHomepageCanonicalCount: inheritedHomepageCanonical.length,
    missingCanonicalCount: missingCanonical.length,
    duplicateCanonicalCount: duplicateCanonical.length,
    incorrectHreflangCount: wrongHreflang.length,
    incorrectOgUrlCount: wrongOgUrl.length,
    unexpectedNoindexCount: unexpectedNoindex.length,
    missingH1Count: missingH1.length,
    multipleH1Count: multipleH1.length,
    invalidJsonLdCount: invalidJsonLd.length,
    duplicateMetaTitleGroupsCount: duplicateTitleGroups.length,
    crossLocaleDuplicateMetaTitleGroupsCount: crossLocaleDuplicateTitleGroups.length,
    duplicateMetaDescriptionGroupsCount: duplicateDescriptionGroups.length,
    uniqueInternalLinksChecked: internalLinkSources.size,
    brokenInternalLinksCount: brokenInternalLinks.length,
    affectedPatternCounts,
  };

  const report = {
    summary,
    duplicateTitleGroups,
    crossLocaleDuplicateTitleGroups,
    duplicateDescriptionGroups,
    multipleH1Urls: multipleH1.map((r) => ({ url: r.requestedUrl, h1Count: r.h1Count })),
    brokenInternalLinks,
    brokenUrls: brokenUrls.map((r) => ({ url: r.requestedUrl, status: r.status })),
    wrongCanonicalsSample: wrongCanonical.slice(0, 60).map((r) => ({
      url: r.requestedUrl,
      canonical: r.canonicalUrl,
      expected: r.expectedCanonical,
      ogUrl: r.ogUrl,
      selfHreflang: r.selfHreflang,
      title: r.title,
    })),
    results: rows,
  };

  if (args.out) {
    const outPath = path.isAbsolute(args.out) ? args.out : path.join(process.cwd(), args.out);
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, JSON.stringify(report, null, 2) + '\n', 'utf-8');
  }

  console.log(JSON.stringify(summary, null, 2));

  if (args.failOnError) {
    const criticalFailures =
      summary.totalUnchecked +
      summary.brokenUrlsCount +
      summary.incorrectCanonicalCount +
      summary.missingCanonicalCount +
      summary.duplicateCanonicalCount +
      summary.unexpectedNoindexCount +
      (args.onlyCanonical
        ? 0
        : summary.incorrectHreflangCount +
          summary.incorrectOgUrlCount +
          summary.invalidJsonLdCount +
          summary.missingH1Count +
          summary.multipleH1Count +
          summary.duplicateMetaTitleGroupsCount +
          summary.crossLocaleDuplicateMetaTitleGroupsCount +
          summary.brokenInternalLinksCount);

    if (criticalFailures > 0) {
      console.error(`SEO AUDIT FAILED with ${criticalFailures} critical errors.`);
      process.exit(1);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
