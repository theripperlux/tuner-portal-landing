# SHOWCASE-ADMIN-GUIDE.md — Administrator Governance Guide

## 1. Accessing the Showcase Reference Manager
1. Configure `SHOWCASE_ADMIN_TOKEN` (minimum 16 random characters) in your server `.env` file and restart the application.
2. Navigate to `https://tunerportal.com/en/admin/showcase` (or `/de/admin/showcase`).
3. Sign in with `SHOWCASE_ADMIN_TOKEN`. Sessions use a signed HttpOnly cookie (`tp_showcase_admin_session`, valid for 8 hours).

> Note: `/admin/showcase` and `/api/admin/showcase/*` send `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store`, and are disallowed in `robots.txt`.

## 2. Importing the 32 Initial Candidate References (Idempotent)
- **Via Admin UI**: Click **Import 32 Candidates** in the top right bar.
- **Via CLI**: Run `npx tsx scripts/import-showcase-references.ts`.
- Running the import multiple times never creates duplicates and never overwrites manually edited classifications.
- All imported records start strictly as `UNCLASSIFIED`, `isPublished = false`, `publicationApproved = false`, `domainVerified = false`.

## 3. Classification Rules (How to Classify Each Business)
Never guess integration types from domain names alone — verify against your authoritative internal records:
- **`FULL_WHITE_LABEL`** (*Full White Label Portal*): Complete customer-facing ECU file service portal hosted/powered by TunerPortal under the customer's own domain and brand.
- **`API_ONLY`** (*API Automation*): Customer operates their own independent website/software and connects to TunerPortal automation via API. Never claim TunerPortal built their frontend.
- **`HYBRID`** (*Hybrid Integration*): Existing customer platform combined with selected TunerPortal modules and automation workflows.
- **`INTERNAL_PROJECT`** (*Technology Showcase*): TunerPortal-owned or first-party reference platform (e.g., `customer.tunerportal.com`). Rendered in a separate *Technology Showcase* section and **excluded** from independent customer statistics.
- **`UNCLASSIFIED`**: Default administrative status — never visible publicly.

## 4. Verification & Publication Checklist
A reference appears publicly on `/[locale]/powered-by-tunerportal` **only when ALL of the following are true**:
1. `integrationType` is NOT `UNCLASSIFIED`.
2. `isTestEnvironment` is `false` (keep e.g. `test.aktuning.com` flagged as Test Environment).
3. **Domain Check**: Click the refresh icon (`Verify Domain`) to run the SSRF-safe HTTPS availability check (`domainVerified = true`, `domainStatus = VERIFIED`).
4. **Permissions**:
   - `publicationApproved = true` (explicit permission from the business)
   - `businessRelationshipConfirmed = true`
   - `publicInfoApproved = true`
5. **Assets (optional)**: Upload a company logo and/or a `1440×900` WebP/AVIF screenshot of the **public** landing/login page only (never logged-in order/account screens), then tick `logoApproved` / `screenshotApproved`.
6. **Verified Features**: Select ONLY technology badges actually enabled and verified for that business.
7. Tick **`isPublished = true`** and save.

## 5. Featuring on the Homepage & Immediate Unpublishing
- **Homepage Feature**: Tick `Feature on Homepage` (`isFeatured = true`) on 6–8 approved independent references. The homepage section remains hidden automatically until at least one approved independent reference is published.
- **Immediate Unpublish**: Click the eye-off button on any row (or untick `isPublished` / `publicationApproved`). Public caches for `/[locale]/powered-by-tunerportal`, `/[locale]`, and `/sitemap.xml` are invalidated immediately.

## 6. Handling Voluntary Customer Opt-Ins
Submissions from the **Get Featured on TunerPortal** form automatically enter the admin table with `source = customer_opt_in`, `integrationType = UNCLASSIFIED`, `isPublished = false`, and `publicationApproved = false`. Review, verify the domain, classify accurately, and approve before publishing. To honor a withdrawal request, unpublish or delete the entry immediately.
