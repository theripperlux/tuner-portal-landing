# SEO-DEPLOYMENT-CHECKLIST.md — Deployment & Live Verification Procedure

> **Status:** Verified locally on production build (`fix/global-canonical-seo`). Do not mark live production fixed until Step 3 below passes against `https://tunerportal.com`.

## 1. Pre-Deployment Checklist (Completed Locally)

- [x] `npm run privacy:audit` — PASS (0 leaks)
- [x] `npm run seo:validate` — PASS (12 locales × 257 Showcase keys)
- [x] `npm run seo:canonical` — PASS (19 / 19 regression tests)
- [x] `npm run test:content` — PASS (80 / 80 Vitest tests)
- [x] `npm run build` — PASS (0 TypeScript errors, 649 routes)
- [x] `node scripts/run-local-seo-audit.mjs seo-validation-results.json` — PASS (599 / 599 sitemap URLs, 0 errors)

## 2. Deployment & Cache Invalidation

- [ ] Merge `fix/global-canonical-seo` into `master` and push to `origin/master` (only after user approval).
- [ ] Wait for production server / hosting deployment (Git pull + clean `.next` build + process restart) to complete.
- [ ] Confirm production environment variables (`BACKEND_API_URL`, `INTERNAL_PROXY_SECRET`, `DYNO_SIGNING_SECRET`, `SHOWCASE_ADMIN_TOKEN`) remain intact.
- [ ] Purge any CDN / reverse-proxy HTML caches for `https://tunerportal.com/*` and `https://tunerportal.com/sitemap.xml` so no stale pre-fix canonical HTML is served.

## 3. Mandatory Post-Deployment Live Verification

- [ ] Run the full live production HTML audit directly against `https://tunerportal.com`:
  ```bash
  node scripts/seo-audit.mjs --base-url https://tunerportal.com --canonical-origin https://tunerportal.com --fail-on-error --out docs/seo/seo-live-verified.json
  ```
- [ ] Verify HTTP `200` and exact self-referencing canonicals on live production for:
  - `https://tunerportal.com/de/features`
  - `https://tunerportal.com/de/pricing`
  - `https://tunerportal.com/en/pricing`
  - `https://tunerportal.com/de/ai-ecu-tuning`
  - `https://tunerportal.com/de/setup-guide`
  - `https://tunerportal.com/de/glossary/ecu`
  - `https://tunerportal.com/de/integrations/autotuner`
  - `https://tunerportal.com/en/white-label-tuning-portal`
  - `https://tunerportal.com/de/powered-by-tunerportal` (confirm `Mitteleuropa`)
  - `https://tunerportal.com/de/blog` & `https://tunerportal.com/de/blog/marketing-your-tuning-shop`
- [ ] Verify `https://tunerportal.com/api/og/showcase?locale=de` returns HTTP `200` (`image/png`).
- [ ] In **Google Search Console**: submit updated `https://tunerportal.com/sitemap.xml` and request re-indexing for `/de/features`, `/de/pricing`, `/en/pricing`, `/de/powered-by-tunerportal`, and `/en/powered-by-tunerportal`.
