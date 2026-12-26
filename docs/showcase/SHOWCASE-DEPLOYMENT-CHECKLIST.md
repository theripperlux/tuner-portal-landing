# TunerPortal — Privacy-First Showcase Deployment & Cache Cleanup Checklist

> **IMPORTANT:** Do not deploy to production until explicit approval is granted after reviewing all local verification results.

## 1. Pre-Deployment Verification

- [ ] Verify branch (`feat/showcase-privacy-first`) is clean and contains no untracked secrets or `package-lock.json`.
- [ ] Run `npm run privacy:audit` -> must exit `0` (`PASS`).
- [ ] Run `npm run showcase:validate` -> all Vitest privacy & i18n tests pass.
- [ ] Run `npm run seo:validate` -> must exit `0` (`PASS`).
- [ ] Run `npm run test:content` -> full test suite passes.
- [ ] Run `npm run build` -> clean Next.js production build with zero TypeScript errors.
- [ ] Confirm `SHOWCASE_ADMIN_TOKEN` (min. 16 chars) is configured in production `.env`.

## 2. Database / Store Migration on Production

- [ ] Run the idempotent, reversible privacy migration before switching traffic or immediately after pull:
  ```bash
  node scripts/migrate-showcase-privacy.mjs
  ```
- [ ] Confirm `data/showcase/references.pre-privacy-migration.json` backup was created.
- [ ] Confirm `data/showcase/settings.json` has `minAggregationThreshold >= 5`.
- [ ] Rollback procedure (if ever required):
  ```bash
  node scripts/migrate-showcase-privacy.mjs --rollback
  ```

## 3. Cache Invalidation & Public Asset Cleanup (Phase 23)

- [ ] Rebuild Next.js production bundle (`rm -rf .next && pnpm build`) and restart the application process (`pm2 restart tunerportal` or systemd/Docker restart) so all server HTML, RSC/Flight payloads, and `/api/showcase` responses are refreshed.
- [ ] Purge CDN / reverse-proxy caches (Cloudflare / Nginx proxy cache) for:
  - `/{locale}/powered-by-tunerportal` (all 12 locales)
  - `/{locale}` (all 12 homepages)
  - `/api/showcase`
  - `/api/og/showcase`
  - `/sitemap.xml`
- [ ] Audit `public/uploads/showcase/` on the production server and remove any previously uploaded confidential customer logos or screenshots belonging to records now set to `PRIVATE` or `ANONYMOUS` (do NOT touch TunerPortal's own `/screenshots/*` or unrelated assets).

## 4. Post-Deployment Verification & Search Engine Recrawl

- [ ] Fetch `https://tunerportal.com/api/showcase` and confirm zero confidential customer names or domains appear in the JSON response.
- [ ] Inspect raw HTML (`curl -s https://tunerportal.com/en/powered-by-tunerportal` and `/de/powered-by-tunerportal`) for:
  - HTTP `200 OK`
  - Correct `<link rel="canonical">` and reciprocal `hreflang` + `x-default`
  - Dedicated `og:image` pointing to `https://tunerportal.com/api/og/showcase?locale=...`
  - Zero confidential customer names/domains in HTML, Flight payloads, or JSON-LD
- [ ] **Google Search Console:** Use URL Inspection on `/en/powered-by-tunerportal` and `/de/powered-by-tunerportal` and click **Request Indexing** to accelerate snippet refresh.
- [ ] **Outdated Snippets Review:** Monitor Google & Bing search results (`site:tunerportal.com/en/powered-by-tunerportal` and `/de/powered-by-tunerportal`) until old snippets are replaced; use Google's *Refresh Outdated Content* tool if cached snippets retain old names.
- [ ] **Social Preview Cache Refresh:** Re-scrape `/en/powered-by-tunerportal` and `/de/powered-by-tunerportal` in Meta Sharing Debugger, LinkedIn Post Inspector, and X Card Validator so the new `1200x630` Open Graph image is cached.
- [ ] **Protected Customer Functionality Smoke Check:** Confirm `/login`, `/register`, `/contact`, `/dyno-configurator`, `/api/dyno/*`, and independent customer portals remain 100% operational.
