# TunerPortal — Automated Privacy & SEO Regression Tests

## Available Verification Commands

| Command | Purpose |
| --- | --- |
| `npm run privacy:audit` | Scans store, privacy settings, UI components, API routes, translations, and docs for confidential customer leakage or admin URLs (aggregate output only). |
| `npm run showcase:validate` | Runs the Vitest privacy, allowlist, revocation, threshold, and 12-locale parity suite (`src/lib/showcase/__tests__/showcase.test.ts`). |
| `npm run seo:validate` | Validates all 12 locale SEO titles/descriptions/H1s, canonical path, dedicated `1200x630` OG image route, JSON-LD, sitemap, and robots rules. |
| `npm run test:content` | Runs the entire repository Vitest suite. |
| `npm run build` | Verifies production TypeScript compilation and Next.js static/dynamic route builds. |

## Privacy Regression Checklist Coverage (Synthetic Fixtures)

- [x] Private customer names, domains, logos, screenshots, emails, credit balances, and internal DB IDs are strictly excluded from public projections (`PRIVATE` and `ANONYMOUS`).
- [x] Administration domains (`admin.*`, `superadmin.*`, `backoffice.*`, `/admin`) and private IPs are blocked at Zod validation and URL check layers.
- [x] Accidental customer name/domain/email mentions inside anonymous descriptions are scrubbed by `sanitizeAnonymousText()`.
- [x] `ANONYMOUS` cards use opaque SHA-256 `impl-*` tokens, generic `/screenshots/*` previews, and internal product CTA routes.
- [x] `PUBLIC_PARTNER` requires explicit `namedPublicationApproved === true` plus all verification flags.
- [x] `OWN_PROJECT` requires explicit `companyOwnershipVerified === true` and is excluded from independent customer statistics.
- [x] `MAKE PRIVATE IMMEDIATELY` revokes public visibility, preserves internal customer data, logs an audit entry, and triggers immediate cache revalidation.
- [x] Minimum aggregation threshold (`>= 5`) suppresses small segments and rounds down truthfully (`formatRoundedThreshold`).
- [x] Customer opt-in submissions always enter the queue strictly as `PRIVATE` and `UNCLASSIFIED`.
- [x] All 12 locales share identical `Showcase` key parity and zero confidential customer domains.
