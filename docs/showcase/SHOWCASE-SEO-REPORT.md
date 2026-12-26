# SHOWCASE-SEO-REPORT.md — International SEO & Structured Data Report

## 1. Indexable Localized Routes (All 12 Supported Locales)
- `/en/powered-by-tunerportal`
- `/de/powered-by-tunerportal`
- `/fr/powered-by-tunerportal`
- `/es/powered-by-tunerportal`
- `/it/powered-by-tunerportal`
- `/nl/powered-by-tunerportal`
- `/ar/powered-by-tunerportal` (full RTL support via `<html dir="rtl">`)
- `/zh/powered-by-tunerportal`
- `/no/powered-by-tunerportal`
- `/pt/powered-by-tunerportal`
- `/ru/powered-by-tunerportal`
- `/sv/powered-by-tunerportal`

## 2. Metadata, Canonicals & Hreflang
- Generated via `buildPageMetadata()` in `src/app/[locale]/powered-by-tunerportal/page.tsx`.
- Unique localized Meta Title, Meta Description, and H1 in all 12 languages (150 translated keys per locale, zero English fallback on non-English routes).
- Self-referencing canonical URL per locale (e.g., `https://tunerportal.com/de/powered-by-tunerportal`).
- Full reciprocal `hreflang` cluster across all 12 locales + `x-default` pointing to `https://tunerportal.com/en/powered-by-tunerportal`.
- Open Graph & Twitter Card metadata with `/opengraph-image`.

## 3. Structured Data (JSON-LD)
- **`BreadcrumbList`**: `Home` → `Powered by TunerPortal`.
- **`CollectionPage` + `ItemList`**: Dynamically generated strictly from approved, published independent references (`data.independent`).
- Each `ListItem` contains only allowlisted public data (`companyName`, `publicCustomerUrl`, approved `companyLogo`, localized `publicDescription`, `integrationType`).
- Safely serialized escaping `<` as `\u003c`.
- Never represents customer businesses as subsidiaries, never fabricates reviews/ratings, never includes unpublished/test/admin records.

## 4. XML Sitemap & Robots Hygiene
- `/powered-by-tunerportal` added across all 12 locales in `src/app/sitemap.ts` with dynamic `lastmod` derived from the latest published reference update.
- External customer domains are strictly outbound links (`rel="noopener noreferrer"`) and NEVER added to TunerPortal's sitemap.
- Filter states are handled client-side without generating thousands of crawlable duplicate query-parameter URLs.
- `/admin/` and `/*/admin/` are explicitly disallowed in `src/app/robots.ts`.

## 5. Internal Linking Cluster
- Linked from: Main Navigation (`SiteNav.tsx`), Footer (`Footer.tsx`), Homepage (`page.tsx` + `HomepagePoweredBySection.tsx`), and key commercial SEO landing pages (`white-label-tuning-portal`, `ecu-file-service`, `api-integration`).
- Showcase page links back cleanly to `/white-label-tuning-portal`, `/ecu-file-service`, `/tuning-portal-software`, `/winols-automation`, `/automated-file-service`, `/api-integration`, `/features`, `/pricing`, `/demo`, `/register`, `/contact`, and `/case-studies/ecufile`.

## 6. Conversion Tracking (Consent Mode v2 Compliant)
8 privacy-safe GA4 events registered in `src/lib/analytics.ts` (never sending emails, account IDs, or private fields):
- `showcase_viewed`, `showcase_filter_used`, `showcase_customer_clicked`, `showcase_api_clicked`, `showcase_white_label_clicked`, `showcase_signup_clicked`, `showcase_demo_clicked`, `showcase_case_study_clicked`.
