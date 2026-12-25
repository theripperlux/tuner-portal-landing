# International SEO, Competitor & AI Search Visibility Report

## 1. Technical SEO Checklist (Implemented)
- **Canonical & Reciprocal `hreflang`**: Every core and SEO landing page emits self-referencing `canonical` URLs plus reciprocal `hreflang` across all 12 active locales (`en, de, fr, es, it, nl, ar, zh, no, pt, ru, sv`) and `x-default` pointing to `/en/...`.
- **XML Sitemap (`/sitemap.xml`)**: Automatically generated across all locales with `alternates.languages`. Excludes `/login`, `/register`, `/dashboard`, `/admin`, and any `noIndex` pages.
- **Robots (`/robots.txt`)**: Allows full crawling of public pages while blocking `/api/`, `/dashboard/`, `/admin/`, `/*/dashboard/`, `/*/admin/`, `/*/login`, `/*/register`, `/*/forgot-password`, `/*/reset-password`, and `/*/dev/`.
- **Structured Data (JSON-LD)**:
  - Global `@graph`: `Organization` (`DEEPXCLUSIVE SARLS`), `WebSite`, `SoftwareApplication` (€0 setup, credit-based usage — single canonical source, zero conflicting prices).
  - Page-level: `BreadcrumbList` and `FAQPage` schemas on Homepage, `/faq`, `/winols-automation`, `/evc-reseller-portal`, `/case-studies/ecufile`, and all structured SEO landing pages.
- **Social Sharing & Manifest**: Branded 1200x630 dynamic `opengraph-image.tsx` + `manifest.ts` + Twitter `summary_large_image`.
- **AI Search Visibility (GEO / ChatGPT Search / Perplexity / Gemini / AI Overviews)**:
  - Clean factual `public/llms.txt` summarizing architecture, verified pricing, URLs, and ECUFile.eu reference.
  - Direct factual Q&A blocks, structured Option A/B/C comparison table, zero fluff, consistent brand/entity facts.

---

## 2. Primary Keyword-to-URL Mapping (No Cannibalization)

| Target URL | Primary EN Keyword | Primary DE Keyword | Search Intent |
| --- | --- | --- | --- |
| `/[locale]` | White Label ECU File Service Software | Eigenes Fileservice Portal erstellen | Commercial / Brand |
| `/[locale]/white-label-tuning-portal` | White Label Tuning Portal | White Label Chiptuning Portal | Commercial |
| `/[locale]/ecu-file-service` | ECU File Service Software | Chiptuning Fileservice Software | Commercial |
| `/[locale]/tuning-portal-software` | Tuning Portal Software | Fileservice Portal Software | Commercial |
| `/[locale]/winols-automation` | WinOLS Automation | WinOLS Automatisierung | Commercial / Integration |
| `/[locale]/winols-lua-plugin` | WinOLS LUA Plugin | WinOLS Lua Integration | Technical / Commercial |
| `/[locale]/evc-reseller-portal` | EVC Reseller Portal | EVC Reseller Portal | Commercial / Niche |
| `/[locale]/automated-file-service` | Automated ECU File Service | Automatischer Fileservice | Commercial |
| `/[locale]/ai-tuning-portal` | AI Tuning Portal | KI Tuning Portal | Commercial |
| `/[locale]/reseller-management` | Tuning Reseller Platform | Tuning Händlerverwaltung | B2B Commercial |
| `/[locale]/tuning-dealer-portal` | Tuning Dealer Portal | Chiptuning Händlerportal | B2B Commercial |
| `/[locale]/start-tuning-business` | Start Your Own Tuning Business | Eigenes Chiptuning Unternehmen gründen | Informational / BOFU |
| `/[locale]/create-your-own-file-service` | Create Your Own File Service | Eigenen Fileservice starten | Commercial / How-To |
| `/[locale]/tuning-file-marketplace` | Tuning File Marketplace | Tuning File Marketplace | Commercial |
| `/[locale]/auto-managed-file-service` | Auto Managed File Service | Auto Managed Fileservice | Commercial |
| `/[locale]/payment-integration` | Tuning Payment Integration | Zahlungsanbieter Tuning Portal | Feature / Commercial |
| `/[locale]/api-integration` | ECU Tuning API Integration | Tuning Portal API | Technical |
| `/[locale]/customer-portal` | Tuning Customer Portal | Chiptuning Kundenportal | Feature |
| `/[locale]/admin-dashboard` | Tuning Admin Dashboard | Fileservice Admin Dashboard | Feature |
| `/[locale]/case-studies/ecufile` | Built with TunerPortal (ECUFile.eu) | ECUFile.eu Referenzprojekt | Proof / Trust |

---

## 3. Competitor Positioning Matrix (`TuningPortal.eu`, `TunerService.com` & Legacy Vendors)

| Dimension | Typical Competitors (`TuningPortal.eu`, `TunerService.com`, legacy portals) | TunerPortal.com Positioning Advantage |
| --- | --- | --- |
| **Upfront Barrier** | High monthly retainers or paid setup / custom quote gates | **€0 Setup Fee**, instant self-service registration, transparent €5/credit usage. |
| **Business Model Flexibility** | Often forces either pure DIY or pure outsourced files | **All 3 models in one**: Own File DB (€5/file), Auto Managed (vacation/beginner), and Marketplace with permanent Auto-Transfer. |
| **WinOLS + EVC Depth** | Manual LUA script hassle or separated tools | Dedicated **WinOLS Interceptor** (encrypted LUA, 2-min anti-loop guard, local `.ols` privacy) + native **EVC Reseller API** shop. |
| **Direct Payouts** | Some platforms intermediate payouts or limit gateways | **100% direct payouts** via operator's own Stripe, PayPal, and Mollie keys + EU VAT checker. |
| **Live Proof** | Generic stock cars & static mockups | Real first-party operational proof (**ECUFile.eu**) + interactive Admin/Customer UI & live Domain Configurator on homepage. |
| **International Reach** | Mostly EN/DE only | **12 active languages including Arabic RTL** + clean expansion path. |

---

## 4. International Target Market Prioritization (31 Markets)

### Tier 1 — Immediate Focus (Highest Tuning Density + Existing Native Language Support)
- **DACH & Benelux**: Germany, Austria, Switzerland, Luxembourg, Netherlands, Belgium (`de`, `nl`, `fr`)
- **Western & Southern Europe**: United Kingdom, Ireland, France, Italy, Spain, Portugal (`en`, `fr`, `it`, `es`, `pt`)
- **North America & Oceania**: USA, Canada, Australia, New Zealand (`en`)

### Tier 2 — High-Growth Expansion (Existing Language Coverage Ready)
- **Nordics**: Norway, Sweden (`no`, `sv`)
- **MENA**: UAE, Saudi Arabia (`ar` with RTL + `en`)
- **LATAM & Africa**: Mexico, Argentina, Chile, Colombia (`es`), Brazil (`pt`), South Africa (`en`)

### Tier 3 — Next Localization Wave (Add After Search Console Demand Validation)
- **Central & Eastern Europe / Turkey**: Poland (`pl`), Turkey (`tr`), Romania (`ro`), Czechia (`cs`), Hungary (`hu`), Bulgaria (`bg`), Croatia (`hr`), Serbia (`sr`), Slovakia (`sk`), Greece (`el`) — localize only when GA4/GSC traffic justifies full native translation quality (never auto-generate thin duplicate country pages).
