# TunerPortal — Privacy Governance Admin Guide

## Accessing the Governance Console

- **URL:** `/en/admin/showcase` (or `/de/admin/showcase`) — strictly protected by `noindex, nofollow` and `Cache-Control: private, no-store, max-age=0`.
- **Authentication:** Requires `SHOWCASE_ADMIN_TOKEN` (minimum 16 characters, verified via timing-safe SHA-256 comparison and HttpOnly HMAC session cookie).

## Managing Publication Privacy Modes

For each internal record in the governance console:

1. **Private (`PRIVATE`)** — Default state for all customers. Zero public visibility in HTML, API, JSON-LD, or sitemaps.
2. **Anonymous (`ANONYMOUS`)** — Recommended mode for independent customers:
   - Choose a generic **Anonymous Business Category** (e.g., *Performance Tuning Business*, *ECU File Service Provider*).
   - Choose a **Broad Geographic Region** (never a city or exact address).
   - Select a **Generic TunerPortal-Owned Preview Asset** (`/screenshots/*`).
   - Verify **Anonymous Description (EN/DE)** contains zero company names, domains, or emails.
   - Toggle granular checkboxes (`Display approved integration category`, `Display approved technology features`, `Display broad geographic region`, `Include in approved aggregate statistics`).
   - Inspect the **Exact Public Output Preview** panel before saving.
3. **Public Partner (`PUBLIC_PARTNER`)** — Named publication ONLY with documented written approval:
   - Selecting `PUBLIC_PARTNER` displays a red **Privacy Warning**.
   - You must check both **Authorized named publication** AND the explicit confirmation checkbox verifying written partner authorization.
   - Logos and screenshots require separate checkboxes (`Authorized company logo`, `Authorized screenshot`).
4. **Own Project (`OWN_PROJECT`)** — Company-owned platforms & official demos:
   - Requires checking **Company ownership verified (DEEPXCLUSIVE)** and selecting a badge (`TECHNOLOGY_SHOWCASE`, `OFFICIAL_DEMO`, `COMPANY_PROJECT`, `LIVE_PLATFORM`).

## Emergency Revocation: `MAKE PRIVATE IMMEDIATELY`

- Available directly in every live table row (`MAKE PRIVATE`) and inside the top bar of the edit modal (`MAKE PRIVATE IMMEDIATELY`).
- Executing this action (`POST /api/admin/showcase/[id]/make-private`):
  1. Sets `publicationMode = 'PRIVATE'`, `isPublished = false`, `isFeatured = false`, `namedPublicationApproved = false`, `logoApproved = false`, `screenshotApproved = false`.
  2. Records `publicationRevokedAt` and appends an internal audit entry.
  3. Immediately calls `revalidateShowcasePages()` across all 12 locales, `/api/showcase`, homepage, and `/sitemap.xml`.
  4. Preserves the underlying internal customer record intact.

## Aggregate Statistics & Internal Audit Trail

- Click **Aggregate Stats** in the top toolbar to configure `minAggregationThreshold` (minimum `5`), `roundDownStep`, and toggle visibility of individual rounded aggregate metrics (`PATCH /api/admin/showcase/settings`).
- Click **Audit Trail** to review internal publication, revocation, and settings changes (`GET /api/admin/showcase/audit`). The audit log is strictly private and never exposed publicly.
