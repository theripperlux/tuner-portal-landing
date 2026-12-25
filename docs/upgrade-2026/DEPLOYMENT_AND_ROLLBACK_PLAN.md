# Safe Deployment, Missing Configurations & Rollback Plan

## 1. Missing Credentials / Information Needed Before Production Deploy
1. **Real Google Analytics 4 Measurement ID (`NEXT_PUBLIC_GA_ID`)**:
   - On production (`134.255.252.73:/var/www/tunerportal/.env`), `NEXT_PUBLIC_GA_ID=` is currently **empty** (which previously triggered the `G-XXXXXXXXXX` placeholder).
   - Provide your real GA4 Measurement ID for `tunerportal.com` (separate from `ECUFile.eu`) and set `NEXT_PUBLIC_GA_ID=G-YOURREALID` in `.env` **before** running `pnpm build`.
2. **Optional Search Engine Verification Tokens**:
   - Google Search Console & Bing Webmaster Tools verification meta tags or DNS TXT records (if not already verified via DNS).
3. **Optional Additional Product Videos**:
   - Currently `public/features/Portal_video.mp4` is present and wired into `/demo`. Additional walkthrough MP4s from the 16-video plan can be dropped into `public/videos/` when recorded.
4. **SSH Security Hardening (Post-Deployment)**:
   - After deployment is confirmed, remove `/etc/ssh/sshd_config.d/01-allow-root-pass.conf` (or change the root password and switch to SSH-key-only auth) and reload `ssh`.

---

## 2. Pre-Deployment Local Verification Checklist
- [ ] `pnpm build` succeeds cleanly with zero build errors.
- [ ] All unit & tenant registration API tests pass (`src/app/api/tenant/register/__tests__/route.test.ts` & `DashboardOverview.test.tsx`).
- [ ] Visual & responsive check across 320px, 390px, 768px, 1280px, 1440px, 1920px in Chrome/Edge/Firefox/Safari.
- [ ] Verify `/en`, `/de`, `/ar` (RTL), `/en/pricing`, `/en/winols-automation`, `/en/evc-reseller-portal`, `/en/case-studies/ecufile`, `/en/faq`, `/en/demo`, `/en/contact`, `/en/privacy`, `/en/imprint`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/opengraph-image`.
- [ ] Verify logged-in user dashboard (`/dashboard`) and `/api/tenant/register` flow remains 100% functional.

---

## 3. Safe Production Deployment Procedure (`134.255.252.73`)
*Do NOT touch `/var/mail`, `/etc/postfix`, `/etc/dovecot`, `/etc/opendkim`, `/etc/roundcube`, or `/var/www/tunerportal/prisma/prod.db`.*

```bash
# 1. Snapshot live prod.db on server before deploy
sqlite3 /var/www/tunerportal/prisma/prod.db ".backup '/root/prod_pre_deploy_$(date +%Y%m%d_%H%M).db'"

# 2. Set real NEXT_PUBLIC_GA_ID in /var/www/tunerportal/.env
# NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX  <-- replace with real GA4 ID

# 3. Deploy code (via git push/pull from upgrade/master-2026 after review)
cd /var/www/tunerportal
git fetch origin
git checkout upgrade/master-2026 # or merged master
pnpm install --frozen-lockfile
pnpm build

# 4. Restart PM2 process zero-risk & check health
pm2 restart tunerportal
pm2 logs tunerportal --lines 50
curl -I https://tunerportal.com/en
curl -I https://tunerportal.com/sitemap.xml
curl -I https://tunerportal.com/llms.txt
```

---

## 4. Instant Rollback Plan
Local immutable backup exists at:
`C:\Users\daniel\Desktop\tunerportal v2\backup_2026-12-24_134.255.252.73`

### Fast Git Rollback (< 60 seconds on server):
```bash
cd /var/www/tunerportal
git checkout master   # commit cbf6740
pnpm install --frozen-lockfile
pnpm build
pm2 restart tunerportal
```

### Full Archive Restore (including `.next` build & SQLite DB):
```bash
# Upload backup_2026-12-24_134.255.252.73/archives/tunerportal_app.tar.gz to /tmp
pm2 stop tunerportal
tar -xzf /tmp/tunerportal_app.tar.gz -C /var/www
pm2 start tunerportal
```
