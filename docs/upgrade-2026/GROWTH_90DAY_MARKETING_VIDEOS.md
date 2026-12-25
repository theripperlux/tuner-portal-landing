# 90-Day Growth Strategy, International Marketing, Video Plan & KPI Framework

## 1. 90-Day Growth Roadmap

### Days 1–15: Technical Foundation & Conversion Core
- Deploy `upgrade/master-2026` safely after adding the genuine GA4 Measurement ID (`NEXT_PUBLIC_GA_ID`).
- Verify `sitemap.xml`, `robots.txt`, `llms.txt`, and `hreflang` in Google Search Console & Bing Webmaster Tools.
- Verify Consent Mode v2 and live events in GA4 DebugView + Google Tag Assistant.
- Run Lighthouse audits across mobile & desktop on `/en`, `/de`, `/en/pricing`, `/en/winols-automation`.

### Days 16–30: Core Landing Pages, Video & Proof
- Publish translated DE/FR/ES/IT/NL/AR copy passes for WinOLS Automation, EVC Reseller Portal, and ECUFile.eu Case Study.
- Record & upload the first 4 high-impact real-software videos (30s Overview, 60s Explainer, Full Portal Setup, WinOLS Interceptor Setup).
- Launch first 6 flagship blog tutorials (starting with WinOLS workflow, starting a file service without coding, and ECUFile.eu walkthrough).

### Days 31–60: International Content & Partnerships
- Publish next 12 practical blog articles targeting EN/DE/ES/FR/IT informational + commercial search queries.
- Review Google Search Console query data to optimize CTR on pages ranking positions 4–15.
- Initiate approved outreach to tuning tool distributors (AutoTuner, KESS3, Flex resellers), WinOLS/EVC communities, and workshop networks.
- Run structured A/B headline & CTA copy tests on Homepage Hero and Pricing page.

### Days 61–90: Scale Winners & Funnel Optimization
- Audit full GA4 activation funnel (`page_view` -> `sign_up_start` -> `sign_up` -> `portal_created` -> `domain_connected` -> `portal_activated` -> `first_credit_purchase`).
- Expand content in top-converting Tier 1 & Tier 2 markets; evaluate Tier 3 languages (`pl`, `tr`, `ro`, `cs`) based on real organic demand.
- Compare CAC and activated portal rate across Organic Search, Google Ads, YouTube, WhatsApp, and partner referrals; define next 90-day sprint.

---

## 2. International Marketing Plan (Approval Required Before Launch)
*(Note: No paid campaigns or outbound messages are started automatically without explicit approval.)*
- **Google Search Ads (BOFU)**: Exact & phrase match campaigns split by language (EN, DE, FR, ES, IT, NL) targeting `white label tuning portal`, `ecu file service software`, `winols automation`, `evc reseller portal`, `eigenes fileservice portal erstellen`.
- **YouTube Long-Form & Shorts**: Authentic screen recordings of real ECU file uploads, WinOLS Interceptor matching, and DNS setup (no stock sports-car hype).
- **Instagram Reels / TikTok / Facebook**: 30–45s vertical clips contrasting "WhatsApp file chaos" vs. automated branded portal downloads.
- **LinkedIn**: B2B positioning for workshop owners, fleet/agri tuners, and hardware distributors.
- **Industry Channels**: Automotive tuning forums, WinOLS & EVC reseller groups, tool-distributor referral partnerships, live monthly product demos/webinars, opt-in onboarding email sequence.

---

## 3. 16-Video Real-Software Production Plan
All videos show the **actual TunerPortal software** (clean 1080p/4K screen capture + English narration with DE/ES/FR/IT/AR subtitles):
1. 30-Second Product Overview
2. 60-Second Explainer: What Is TunerPortal?
3. Complete Portal Setup (Account to Live Portal)
4. Domain Setup Explained (`mytuning.com`)
5. Subdomain & DNS CNAME Setup (`portal.` & `admin.`)
6. Admin Dashboard Full Walkthrough
7. Customer Portal Full Walkthrough
8. WinOLS LUA & Interceptor Integration Walkthrough
9. EVC Reseller API Setup & Package Sales
10. Setting Up Your Own File Database (€5/file)
11. Using the Marketplace & Auto-Transfer
12. Enabling Auto Managed (Holidays & Beginners)
13. Connecting Stripe, PayPal & Mollie (100% Direct Payouts)
14. Dealer & Reseller Management (Groups, Discounts, Slaves)
15. Credit System Explained (Operator Credits vs. Customer Purchases)
16. ECUFile.eu Live Walkthrough (Built with TunerPortal)

---

## 4. KPI & Conversion Measurement Framework
Track strictly across comparable periods in GA4 + Search Console + internal billing DB (never store PII, emails, customer domains, or ECU filenames in GA4):
- **Acquisition**: Organic clicks, impressions, avg. position, CTR, traffic by country/language/landing page, AI search referrals (Perplexity, ChatGPT, Bing/Copilot).
- **Engagement**: `demo_open`, `demo_complete`, `pricing_view`, `pricing_calculator_used`, `whatsapp_click`, `setup_guide_view`, `winols_integration_view`, `evc_reseller_view`.
- **Activation Funnel**: `sign_up_start` -> `sign_up` -> `portal_created` -> `domain_connected` -> `portal_activated` -> `first_credit_purchase` -> `first_order_completed`.
- **Business Health**: Paying portal operators, recurring active operators, activation conversion rate, CAC per activated portal, average credit revenue per operator.
