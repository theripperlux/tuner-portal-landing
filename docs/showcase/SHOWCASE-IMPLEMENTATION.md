# SHOWCASE-IMPLEMENTATION.md — Powered by TunerPortal

## 1. Architecture Overview
The **Powered by TunerPortal** Customer Showcase & Reference Management System is integrated directly into the existing Next.js 16.5 (App Router) + React 19 + `next-intl` 4 + Tailwind CSS v4 codebase (`tuner-portal-landing`).

Because `tuner-portal-landing` operates without a local Prisma/SQLite database (connecting to the external Super-Admin API via `src/lib/backend.ts`), the showcase uses a dedicated, server-only, atomic JSON repository (`data/showcase/references.json`, stored strictly outside `public/`) with full Zod v4 schema validation. No duplicate database dependencies or destructive migrations were introduced.

## 2. New Files Created
- **Core Backend & Governance (`src/lib/showcase/`)**:
  - `types.ts` — Internal administrative schema (`ShowcaseReferenceRecord`) strictly separated from the public allowlist (`PublicShowcaseReference`), aggregate stats (`PublicShowcaseStats`), and admin summary (`AdminShowcaseSummary`).
  - `validation.ts` — Zod validation schemas, administration/private URL blocker (`isForbiddenAdminOrPrivateUrl`), Phase 7 publication validator (`isEligibleForPublicDisplay`), strict field-by-field allowlist projection (`toPublicReference`), and deduplicated aggregate stats (`computePublicStats`).
  - `seed.ts` — All 32 initial candidate records (`INITIAL_CANDIDATE_REFERENCES`) and 100% idempotent `mergeSeedCandidates()` merger.
  - `store.ts` — Server-only atomic storage layer (`listAdminReferences`, `createAdminReference`, `updateAdminReference`, `deleteAdminReference`, `importInitialCandidates`, `submitCustomerOptIn`, `getPublicShowcaseData`).
  - `domainCheck.ts` — Controlled SSRF-safe public domain verifier (DNS public IP verification blocking private/loopback/cloud-metadata ranges, manual redirect re-validation, 6s timeout, per-host rate limiting).
  - `adminAuth.ts` — Constant-time HMAC-SHA256 HttpOnly cookie authentication (`SHOWCASE_ADMIN_TOKEN` / `INTERNAL_PROXY_SECRET`, fail-closed when unset).
  - `cache.ts` — Immediate cache invalidation (`revalidateShowcasePages`) across all 12 locales + `/sitemap.xml`.
  - `__tests__/showcase.test.ts` — Automated Vitest suite verifying all publication, privacy, SSRF, idempotency, auth, and 12-locale translation rules.
- **API Routes (`src/app/api/`)**:
  - `api/showcase/route.ts` — Public read-only endpoint returning strictly allowlisted public records only.
  - `api/showcase/opt-in/route.ts` — Voluntary customer participation submission (honeypot + IP rate limit, always queued `UNCLASSIFIED` & unpublished).
  - `api/admin/showcase/auth/route.ts` — Admin session login/logout/status (`private, no-store`, `noindex`).
  - `api/admin/showcase/route.ts` — Admin list & create.
  - `api/admin/showcase/[id]/route.ts` — Admin patch (classify/approve/publish/unpublish/feature) & delete.
  - `api/admin/showcase/[id]/verify-domain/route.ts` — Admin on-demand SSRF-safe domain availability check.
  - `api/admin/showcase/import/route.ts` — Admin idempotent 32-candidate import trigger.
  - `api/admin/showcase/upload/route.ts` — Safe logo & screenshot upload (magic-byte check for PNG/JPEG/WebP/AVIF/sanitized SVG, max 3 MB).
- **Pages & UI Components**:
  - `src/app/[locale]/powered-by-tunerportal/page.tsx` — Main localized showcase page across all 12 locales (Hero, Integration Categories, Dynamic Verified Stats, Gallery + Filters, Dedicated API Automation section, White Label vs API vs Hybrid comparison table, Automation Workflow visualization with manual fallback, Voluntary Opt-In, Internal SEO Links, Final CTA, `CollectionPage` + `ItemList` + `BreadcrumbList` JSON-LD).
  - `src/app/[locale]/admin/showcase/page.tsx` & `src/components/showcase/ShowcaseAdminClient.tsx` — Protected administrative console.
  - `src/components/showcase/ShowcaseGalleryClient.tsx` — Interactive gallery, filters, search, verified country filter, and separated Technology Showcase.
  - `src/components/showcase/ShowcaseOptInCard.tsx` — Voluntary customer showcase participation form (unchecked by default).
  - `src/components/showcase/HomepagePoweredBySection.tsx` — Homepage featured showcase (automatically hidden when 0 approved references exist).
- **Seed Data & CLI**:
  - `data/showcase/references.json` — Pre-seeded with all 32 initial candidate records (`UNCLASSIFIED`, unpublished).
  - `scripts/import-showcase-references.ts` — Idempotent CLI importer.

## 3. Modified Existing Files
- `src/i18n/routing.ts` — Registered `/powered-by-tunerportal`.
- `src/app/robots.ts` — Disallowed `/admin/` and `/*/admin/`.
- `src/app/sitemap.ts` — Added `/powered-by-tunerportal` across all 12 locales with dynamic `lastmod` and reciprocal `hreflang` (zero external customer domains in sitemap).
- `src/app/[locale]/page.tsx` — Mounted `<HomepagePoweredBySection />` and linked Section 07 to `/powered-by-tunerportal`.
- `src/components/SiteNav.tsx` & `src/components/Footer.tsx` — Added localized navigation links to `/powered-by-tunerportal`.
- `src/data/seoLandingPages.ts` — Added internal links from White Label, ECU File Service, and API Integration pages.
- `src/lib/analytics.ts` — Added 8 privacy-safe showcase conversion tracking events respecting Google Consent Mode v2.
- `messages/{en,de,fr,es,it,nl,ar,zh,no,pt,ru,sv}.json` — Added 150 translated `Showcase` keys per locale.
- `.env.example` — Documented `SHOWCASE_ADMIN_TOKEN`.

## 4. Customer Data Protection Controls
- Only public customer-facing `https://` URLs are accepted; `admin.*`, `superadmin.*`, `/wp-admin`, private/local hosts, and credential URLs are rejected by Zod and runtime validators.
- `toPublicReference()` acts as a strict field allowlist — internal IDs, review notes, approval timestamps, domain check diagnostics, contact emails, phone numbers, and credit data can never enter HTML, client JS, JSON-LD, or `/api/showcase`.
- Logos and screenshots require explicit `logoApproved` / `screenshotApproved` flags before rendering.
- No customer websites are loaded in iframes; external links open with `target="_blank" rel="noopener noreferrer"` (plus `sponsored` when flagged).
