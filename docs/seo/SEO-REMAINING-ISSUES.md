# SEO-REMAINING-ISSUES.md — Remaining Technical Notes & Non-Blocking Observations

## 1. Critical Technical SEO Errors Remaining in Local Production Build

- **Incorrect Canonicals:** `0`
- **Inherited Homepage Canonicals:** `0`
- **Broken Sitemap URLs (404/500):** `0`
- **Redirected Sitemap URLs:** `0`
- **Incorrect Hreflang Self-References:** `0`
- **Incorrect `og:url` Tags:** `0`
- **Unexpected `noindex` Directives:** `0`
- **Missing `<h1>` Pages:** `0`
- **Duplicate Meta Titles / Descriptions (within same locale):** `0`

## 2. Non-Blocking Observations & Future Improvements

1. **Live Production Deployment Still Pending:**
   - All fixes are verified on the local production build (`fix/global-canonical-seo`) and have **not yet been pushed to `master` / deployed to `https://tunerportal.com`**. Live production still serves the pre-fix baseline until deployed.
2. **Non-EN/DE Metadata Localization on Secondary Static Pages:**
   - `/pricing`, `/features`, and `/powered-by-tunerportal` have full native 12-language SEO metadata.
   - Older secondary pages (`/ai-ecu-tuning`, `/setup-guide`, `/glossary`, `/winols-interceptor`, `/why-tunerportal`, `/terms`) currently provide German (`de`) and English (`en` fallback for the remaining 10 locales) titles/descriptions while maintaining 100% accurate locale-specific canonicals, `hreflang` clusters, and `og:url`. Expanding those 6 secondary pages to full 12-language copy can be done incrementally without affecting canonical integrity.
3. **Blog Language Pools (`en` & `de`):**
   - MDX blog posts currently exist in `en` and `de` pools (with English body content in several `de` posts). `blog/[slug]/page.tsx` now accurately limits `hreflang` alternates to existing blog locale pools (`en`, `de`) so search engines never receive links to non-existent translations.
4. **Next.js `opengraph-image` Build Warning (`metadataBase` on root `/opengraph-image`):**
   - Next.js emits a benign build-time warning for `/opengraph-image` static resolution because `src/app/layout.tsx` does not exist (root layout is `src/app/[locale]/layout.tsx`, which sets `metadataBase: new URL('https://tunerportal.com')`). All public locale HTML pages resolve `https://tunerportal.com/opengraph-image` and `https://tunerportal.com/api/og/showcase?locale=...` cleanly as verified in `seo-validation-results.json`.
5. **CI Integration:**
   - No `.github/workflows` directory currently exists in the repository. Once GitHub Actions CI is enabled, add `npm run seo:canonical && npm run seo:validate && npm run privacy:audit && npm run build && node scripts/run-local-seo-audit.mjs` as a required pull-request check.
