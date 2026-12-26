# TunerPortal — Privacy-First Customer Showcase Implementation

## 1. Strategic Overview & Previous Implementation

The previous `/powered-by-tunerportal` showcase implementation could expose named independent customer portals, customer domains, and later relied on static fabricated system counts (`src/data/anonymizedSystems.ts`) and exact sub-threshold country pin counts (`GlobalNetworkMap.tsx`).

To protect TunerPortal's B2B customers from competitor poaching and uphold strict white-label confidentiality, the showcase has been refactored into a **Privacy-First Architecture** guided by:

> **YOUR BRAND. YOUR CUSTOMERS. YOUR AUTOMATION. YOUR PRIVACY.**

## 2. Four Publication Privacy Modes (`src/lib/showcase/types.ts`)

Every internal customer governance record in `data/showcase/references.json` carries an explicit `publicationMode`:

1. **`PRIVATE` (Mandatory Default)**:
   - Completely excluded from all public HTML, RSC/Flight payloads, `/api/showcase`, JSON-LD, Open Graph metadata, and sitemaps.
   - May contribute only to verified, threshold-enforced (`>= 5`) rounded aggregate statistics when `includeInAggregateStats = true` and `domainVerified = true`.
2. **`ANONYMOUS` (Preferred Public Reference Mode)**:
   - Projected strictly through `toPublicAnonymousImplementation()` into `PublicAnonymousImplementation`.
   - Exposes ONLY: an opaque SHA-256 display token (`impl-<10-hex>`), generic business category, optional broad geographic region (only if that region meets the minimum aggregation threshold `>= 5`), scrubbed non-identifying description, verified non-identifying technology badges, a generic TunerPortal-owned screenshot (`/screenshots/*`), and an **internal TunerPortal product CTA route** (`/white-label-tuning-portal`, `/api-integration`, `/winols-automation`, `/automated-file-service`, `/reseller-management`).
   - Strictly excludes: company name, customer domain, external URL, logo, original screenshot, internal DB ID, exact country/city, email, balance, and review notes.
3. **`PUBLIC_PARTNER` (Explicit Authorization Only)**:
   - Requires ALL of: `publicationMode === 'PUBLIC_PARTNER'`, `namedPublicationApproved === true`, `publicationApproved === true`, `businessRelationshipConfirmed === true`, `publicInfoApproved === true`, `domainVerified === true`, `domainStatus === 'VERIFIED'`, `isPublished === true`, and `isTestEnvironment === false`.
   - Admin UI displays a mandatory privacy warning and explicit confirmation checkbox before enabling.
4. **`OWN_PROJECT` (Company-Owned Technology Showcases)**:
   - Requires `companyOwnershipVerified === true` and `publicationApproved === true`.
   - Displayed exclusively in the separated **Explore Our Technology in Action** section with badges (`TECHNOLOGY SHOWCASE`, `OFFICIAL DEMO`, `COMPANY PROJECT`, `LIVE PLATFORM`).
   - Never counted as an independent paying customer in aggregate statistics.

## 3. Server-Side Data Allowlists & Serialization Boundary

Confidential fields are stripped **server-side before serialization** (`src/lib/showcase/validation.ts`, `src/lib/showcase/store.ts`):
- No CSS hiding or client-side stripping of sensitive records.
- `sanitizeAnonymousText()` defensively scrubs any accidental company name, domain, URL, or email mention inside anonymous descriptions.
- `isForbiddenAdminOrPrivateUrl()` permanently blocks `admin.*`, `superadmin.*`, `backoffice.*`, `/admin`, HTTP URLs, private IPs, and embedded credentials.
- `src/data/anonymizedSystems.ts` (containing fabricated user counts and hardcoded 71 cards) has been completely removed.

## 4. Safe, Idempotent, Reversible Migration (`scripts/migrate-showcase-privacy.mjs`)

- Creates a one-time snapshot at `data/showcase/references.pre-privacy-migration.json` (reversible via `--rollback`).
- Converts all legacy records to `publicationMode: 'PRIVATE'`, sets `namedPublicationApproved: false`, `isPublished: false`, `isFeatured: false`, preserves all internal classifications/history, prepares draft non-identifying anonymous fields, initializes `data/showcase/settings.json` (`minAggregationThreshold: 5`, `roundDownStep: 5`), and logs a `PRIVACY_MIGRATION` event in `data/showcase/audit.log.json`.
- Fully idempotent: re-running never duplicates records or overwrites post-migration admin reviews.

## 5. Privacy-Safe Global Presence & Aggregate Statistics

- **Minimum Aggregation Threshold:** Configurable in admin (`>= 5` independent businesses per geographic or technology segment; default `5`).
- **Truthful Round-Down Logic:** `formatRoundedThreshold()` strictly rounds DOWN (e.g., `8 -> "5+"`, `4 -> suppressed`).
- **World Map (`src/components/home/GlobalNetworkMap.tsx`):** Removed all individual customer city pins, sub-threshold country counts, and hardcoded portal numbers; replaced with broad regional presence highlights (`Western Europe`, `Central Europe`, `Northern Europe`, `Southern Europe`, `North America`, `Asia-Pacific`).

## 6. Remaining Limitations

- **Search Engine & Social Caches:** Previously crawled Google/Bing snippets or third-party social preview caches may persist until search engines recrawl updated pages (see `SHOWCASE-DEPLOYMENT-CHECKLIST.md`).
- **File-Backed Governance Store:** The governance store (`data/showcase/*.json`) is designed for single-node / persistent-volume deployments. If horizontally scaled across multiple stateless containers without shared storage, migrate `store.ts` to the primary database backend while keeping the exact same `validation.ts` allowlist projections.
- **Explicitly Authorized Official Partners in `SITE_CONFIG`:** First-party/parent/official partner references explicitly configured in `src/config/site.ts` (`ecufile.eu`, `deepxclusive.com`, `tunerfiles.eu`) remain clearly disclosed in the dedicated reference/footer sections as separately approved partnerships/company projects.
