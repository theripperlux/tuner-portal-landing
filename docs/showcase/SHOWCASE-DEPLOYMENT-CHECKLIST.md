# SHOWCASE-DEPLOYMENT-CHECKLIST.md

## Pre-Deployment Verification (Local Branch `feat/powered-by-tunerportal`)
- [x] Safe Git branch created from clean `master` (`feat/powered-by-tunerportal`).
- [x] Zero destructive database migrations required (file-backed store in `data/showcase/references.json`).
- [x] All 32 initial candidates seeded strictly `UNCLASSIFIED` & unpublished.
- [x] Strict public allowlist & SSRF/admin-domain protections unit tested.
- [x] All 12 locales translated with 150 `Showcase` keys each (verified by automated test).
- [x] Vitest suite passing (`60/60` tests across 8 suites).
- [x] Production `next build` passing with 0 TypeScript errors.
- [ ] **Awaiting explicit owner approval before merging to `master` / deploying to production.**

## Production Server Setup Steps (After Approval)
1. Merge `feat/powered-by-tunerportal` into `master` and push to `https://github.com/theripperlux/tuner-portal-landing`.
2. On the target production server, set a strong random `SHOWCASE_ADMIN_TOKEN` (>= 32 chars) in `.env`.
3. Ensure write permissions for the Node/PM2 process on:
   - `data/showcase/` (reference store persistence)
   - `public/uploads/showcase/` (admin-uploaded logos & `1440×900` WebP/AVIF screenshots)
4. Rebuild and restart the Next.js server (`pnpm build && pm2 restart tunerportal --update-env` or auto-deploy pipeline).
5. Verify live:
   - `GET /en/powered-by-tunerportal` & `/de/powered-by-tunerportal` & `/ar/powered-by-tunerportal` → `200 OK`
   - `GET /api/showcase` → `200 OK` returning `independent: []` until references are approved (confirm zero private fields!)
   - `GET /api/admin/showcase` without session cookie → `401 Unauthorized`
   - `GET /sitemap.xml` includes all 12 `/powered-by-tunerportal` URLs and zero external customer domains
   - `GET /robots.txt` disallows `/admin/` and `/*/admin/`
6. Sign into `/en/admin/showcase`, run domain verification on approved customers, classify (`FULL_WHITE_LABEL` / `API_ONLY` / `HYBRID` / `INTERNAL_PROJECT`), upload approved logos/screenshots, and publish only customers with confirmed permission.

## Known Limitations & Follow-Ups
- **Automatic headless screenshot capture**: Intentionally deferred in favor of the safer admin-approved manual upload workflow (Phase 10 preference), keeping the server free of Chromium/Puppeteer resource overhead.
- **Storage persistence across ephemeral serverless deployments**: If hosted on an ephemeral filesystem (e.g. standard Vercel Serverless), `data/showcase/references.json` and `public/uploads/showcase/` should be backed by your persistent backend API (`BACKEND_API_URL`) or object storage rather than local disk. On a persistent VPS / Docker volume, local atomic JSON + disk uploads work out of the box.
- **Lighthouse production score measurement**: Run Lighthouse against live production URLs after deployment and after approving initial customer references.
