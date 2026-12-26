# SEO-CANONICAL-BEFORE.md — Baseline Live Audit (`https://tunerportal.com`)

- **Audited Target:** Live production `https://tunerportal.com/sitemap.xml`
- **Audit Timestamp:** `2026-12-26T16:55:06Z`
- **Raw Machine-Readable Snapshot:** `docs/seo/seo-before-results.json`

## Measured Baseline Summary (Before Fix)

| Metric | Measured Value |
| --- | ---: |
| Total Sitemap URLs | 609 |
| Unique Sitemap URLs | 609 |
| Total URLs Successfully Checked | 609 |
| Unchecked / Fetch Errors | 0 |
| **Incorrect Canonical URLs** | **197** |
| **Inherited Homepage Canonicals** | **197** |
| Missing Canonical URLs | 0 |
| Duplicate Canonical URLs | 0 |
| **Incorrect Hreflang Self-References** | **197** |
| **Incorrect `og:url` Tags** | **250** |
| **Broken URLs (HTTP 404 / 500)** | **10** (2× HTTP 500, 8× HTTP 404) |
| **Redirected Sitemap URLs** | **5** |
| **Unexpected `noindex` Directives (on 404 URLs)** | **8** |
| **Missing `<h1>` Headings** | **24** (`/[locale]/setup-guide`, `/[locale]/dyno-configurator`) |
| Invalid JSON-LD Blocks | 0 |
| **Duplicate Meta Title Groups (within same locale)** | **12** |
| **Duplicate Meta Description Groups (within same locale)** | **12** |

## Confirmed Root Cause

1. **`src/app/[locale]/layout.tsx`** called `buildPageMetadata({ locale, path: '' })`, attaching homepage `alternates.canonical` (`https://tunerportal.com/{locale}`), homepage `alternates.languages`, and homepage `openGraph.url` to the parent locale layout. Every subpage without explicit overrides inherited the homepage canonical, homepage hreflangs, and homepage Open Graph URL via Next.js metadata merging.
2. **Client-only pages (`/pricing`, `/features`) and static-metadata subpages (`/ai-ecu-tuning`, `/setup-guide`, `/glossary`, `/glossary/[term]`, `/integrations/[slug]`, `/winols-interceptor`, `/why-tunerportal`, `/terms`)** lacked localized `generateMetadata()` using `buildPageMetadata()`.
3. **Blog / MDX routes (`/blog/[slug]`, `/case-studies/[slug]`, `/lp/[slug]`, `/why/[slug]`, `/solutions/[slug]`)** omitted `openGraph.url`, causing 53 additional `og:url` homepage mismatches.
4. **Broken German Blog YAML (`src/content/de/blog/marketing-your-tuning-shop.mdx`)** contained unescaped double quotes inside `description`, throwing a `YAMLException` (HTTP 500) on `/de/blog` and `/de/blog/marketing-your-tuning-shop`.
5. **Sitemap & Routing Mismatch (`src/i18n/routing.ts`, `src/app/sitemap.ts`)** emitted 5 redirected `/en/features/*` URLs and 8 broken 404 `/de/funktionen/*` & `/de/loesungen/*` URLs (because `src/proxy.ts` serves App Router routes at `/features` and `/solutions/[slug]`).
6. **Missing `<h1>` on `/[locale]/setup-guide` and `/[locale]/dyno-configurator`** (24 pages rendered `<h2>` only).
7. **Untranslated Geographic Labels on `/de/powered-by-tunerportal`** (`Central Europe` rendered in English instead of `Mitteleuropa`).

## Affected Route Patterns (Before Fix)

- `/[locale]/pricing` (12 URLs)
- `/[locale]/features` (12 URLs)
- `/[locale]/setup-guide` (12 URLs)
- `/[locale]/winols-interceptor` (12 URLs)
- `/[locale]/ai-ecu-tuning` (12 URLs)
- `/[locale]/why-tunerportal` (12 URLs)
- `/[locale]/glossary` (12 URLs)
- `/[locale]/terms` (12 URLs)
- `/[locale]/integrations/{evc-winols,alientech-kess3,autotuner,stripe}` (48 URLs)
- `/[locale]/glossary/{dtc,cvn,ecu,winols}` (48 URLs)
- `/en/features/*` (5 redirected URLs)
- `/de/funktionen/*` (5× HTTP 404) & `/de/loesungen/*` (3× HTTP 404)
- `/de/blog` & `/de/blog/marketing-your-tuning-shop` (2× HTTP 500)
