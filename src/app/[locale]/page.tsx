import { getLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  ArrowRight,
  MessageCircle,
  ExternalLink,
  PlayCircle,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  ShoppingBag,
  Cpu,
  Globe,
} from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { FaqAccordion } from '@/components/FaqAccordion';
import { HeroPortalShowcase } from '@/components/home/HeroPortalShowcase';
import { EcosystemDiagram } from '@/components/home/EcosystemDiagram';
import { PortalSetupSteps } from '@/components/home/PortalSetupSteps';
import { DomainConfigurator } from '@/components/home/DomainConfigurator';
import { DynoConfiguratorStudio } from '@/components/dyno/DynoConfiguratorStudio';
import { BusinessModelsSection } from '@/components/home/BusinessModelsSection';
import { FeaturesBento } from '@/components/home/FeaturesBento';
import { RevenueCalculator } from '@/components/home/RevenueCalculator';
import { MotionReveal } from '@/components/ui/DynamicPrimitives';
import { BrandLogosBar } from '@/components/home/BrandLogosBar';
import { GlobalNetworkMap } from '@/components/home/GlobalNetworkMap';
import { ServicesHighlight } from '@/components/home/ServicesHighlight';
import { HomepagePoweredBySection } from '@/components/showcase/HomepagePoweredBySection';
import { SITE_CONFIG, getWhatsAppUrl } from '@/config/site';
import { PRICING_CONFIG } from '@/config/pricing';
import { FAQ_ITEMS } from '@/data/faqData';
import { buildFaqSchema, buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';

  return buildPageMetadata({
    locale,
    path: '',
    title: isDe
      ? 'White-Label ECU Fileservice Software | Eigenes Tuning-Portal erstellen | TunerPortal'
      : 'White Label ECU File Service Software | Create Your Own Tuning Portal | TunerPortal',
    description: isDe
      ? 'Starte dein eigenes White-Label ECU-Fileservice-Portal unter deiner Domain. Kostenlose Einrichtung, WinOLS LUA & EVC-Reseller-Integration, Stripe/PayPal/Mollie & Reseller-Verwaltung.'
      : 'Launch your own professional white-label ECU file service portal under your own brand and domain. Free setup, WinOLS LUA & EVC reseller integration, automated delivery, and global reseller management.',
    keywords: isDe
      ? [
          'Eigenes Fileservice Portal erstellen',
          'White Label Chiptuning Portal',
          'Chiptuning Fileservice Software',
          'WinOLS Automatisierung',
          'EVC Reseller Portal',
          'Automatischer Fileservice',
        ]
      : [
          'White Label Tuning Portal',
          'White Label ECU File Service',
          'ECU File Service Software',
          'Create Your Own Tuning Portal',
          'WinOLS Automation',
          'EVC Reseller Portal',
          'Tuning Portal Software',
        ],
  });
}

export default async function HomePage() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const tHome = await getTranslations({ locale, namespace: 'HomeV2' });
  const whatsappUrl = getWhatsAppUrl(locale);

  const featuredFaqs = FAQ_ITEMS.filter((item) => item.featured);
  const faqSchema = buildFaqSchema(
    featuredFaqs.map((f) => ({
      question: isDe ? f.qDe : f.qEn,
      answer: isDe ? f.aDe : f.aEn,
    }))
  );

  const heroPillars = [
    { href: '#operating-modes', icon: SlidersHorizontal, label: tHome('hero.pillarModes') },
    { href: '#platform-features', icon: ShoppingBag, label: tHome('hero.pillarShop') },
    { href: '#ecosystem', icon: Cpu, label: tHome('hero.pillarAutomation') },
    { href: '#domain-preview', icon: Globe, label: tHome('hero.pillarWhiteLabel') },
  ];

  return (
    <div className="bg-[#fafafa] dark:bg-[#09090b] min-h-screen text-zinc-900 dark:text-zinc-100 transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <SiteNav />

      <main>
        {/* 01 / ASYMMETRIC CARBON EDITORIAL HERO (follows light / dark mode & 12 locales incl. RTL) */}
        <section className="relative bg-white text-zinc-950 dark:bg-[#060608] dark:text-white overflow-hidden">
          {/* Architectural Carbon Grid + Subtle Directional Crimson Depth Light */}
          <div aria-hidden="true" className="absolute inset-0 carbon-grid opacity-60 pointer-events-none" />
          <div
            aria-hidden="true"
            className="drift-slow absolute -top-48 end-[-120px] w-[760px] h-[560px] rounded-full bg-red-600/[0.11] blur-[140px] pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white dark:from-[#060608] to-transparent pointer-events-none"
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-18 lg:pb-24 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
              {/* Left Editorial Column (6 cols) */}
              <div className="lg:col-span-6 space-y-5">
                {/* Architectural Index Line */}
                <div className="hero-in hero-in-1 flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-red-600 dark:text-red-500 shrink-0 whitespace-nowrap">01 /</span>
                  <span className="h-px w-8 bg-zinc-300 dark:bg-white/25 shrink-0" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
                    {tHome('hero.eyebrow')}
                  </span>
                </div>

                {/* Bold Tight Display Headline (Single Semantic H1) */}
                <h1 className="hero-in hero-in-2 font-display text-4xl sm:text-5xl xl:text-[60px] font-bold tracking-[-0.035em] leading-[1.03] text-zinc-950 dark:text-white">
                  {tHome('hero.headlineLead')}{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-950 via-zinc-700 to-zinc-500 dark:from-white dark:via-zinc-200 dark:to-zinc-400">
                    {tHome('hero.headlineAccent')}
                  </span>
                </h1>

                {/* Core Selling Message Signature */}
                <p className="hero-in hero-in-2 font-display text-sm sm:text-base font-bold tracking-[0.02em] text-red-600 dark:text-red-400 border-s-2 border-red-600 ps-3.5">
                  {tHome('brandSignature')}
                </p>

                {/* Crisp Value Proposition */}
                <p className="hero-in hero-in-3 text-base sm:text-[17px] text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
                  {tHome('hero.subheadline')}
                </p>

                {/* Scannable 4-Pillar Quick-Jump Strip */}
                <div className="hero-in hero-in-3 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-w-xl">
                  {heroPillars.map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <a
                        key={pillar.href}
                        href={pillar.href}
                        className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] border border-zinc-200/90 dark:border-white/10 hover:border-red-500/40 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                        <span className="truncate">{pillar.label}</span>
                      </a>
                    );
                  })}
                </div>

                {/* Primary / Secondary / WhatsApp Actions */}
                <div className="hero-in hero-in-4 space-y-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/register"
                      className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm sm:text-base transition-all shadow-lg shadow-red-600/25"
                    >
                      {tHome('hero.ctaPrimary')}
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </Link>
                    <Link
                      href="/demo"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-900 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:border-white/15 dark:text-white font-semibold text-sm sm:text-base transition-colors"
                    >
                      <PlayCircle className="w-4 h-4 text-red-500" />
                      {tHome('hero.ctaDemo')}
                    </Link>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-3.5 rounded-xl text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      <span>{tHome('hero.ctaWhatsapp')}</span>
                    </a>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300">
                    {tHome('hero.ctaProcessNote')}
                  </p>
                </div>

                {/* Transparent 4-Item Pricing & Payout Ledger */}
                <div className="hero-in hero-in-4 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 mt-1 border-t border-zinc-200 dark:border-white/10">
                  <div>
                    <p className="font-mono text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white tabular-nums">
                      0 €
                    </p>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300 mt-0.5">
                      {tHome('hero.metricSetup')}
                    </p>
                  </div>
                  <div className="sm:border-s border-zinc-200 dark:border-white/10 sm:ps-3.5">
                    <p className="font-mono text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white tabular-nums">
                      {PRICING_CONFIG.minActivationEur} €
                    </p>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300 mt-0.5">
                      {tHome('hero.metricActivation')}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                      {tHome('hero.metricActivationSub')}
                    </p>
                  </div>
                  <div className="sm:border-s border-zinc-200 dark:border-white/10 sm:ps-3.5">
                    <p className="font-mono text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white tabular-nums">
                      {PRICING_CONFIG.ownFileEur} €
                    </p>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300 mt-0.5">
                      {tHome('hero.metricOwnFile')}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                      {tHome('hero.metricOwnFileSub')}
                    </p>
                  </div>
                  <div className="sm:border-s border-zinc-200 dark:border-white/10 sm:ps-3.5">
                    <p className="font-mono text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      {tHome('hero.metricDirectValue')}
                    </p>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300 mt-0.5">
                      <Link
                        href="/pricing"
                        className="hover:text-zinc-950 dark:hover:text-white underline decoration-zinc-300 dark:decoration-zinc-600 underline-offset-4"
                      >
                        {tHome('hero.metricDirectLabel')}
                      </Link>
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                      {tHome('hero.metricDirectSub')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Interactive 3D Layered Portal Deck (6 cols) */}
              <div className="lg:col-span-6">
                <HeroPortalShowcase variant="hero" />
              </div>
            </div>
          </div>
        </section>

        {/* MANUFACTURER & PAYMENT BRAND LOGOS SHOWCASE */}
        <BrandLogosBar />

        {/* 02 / INTERACTIVE VISUAL ECOSYSTEM MAP (Channels -> Branded Core + Shop -> Switchable Fulfillment) */}
        <EcosystemDiagram />

        {/* 03 / SELF-MANAGED · HYBRID · FULLY MANAGED COMPARISON (Your Rules — Toggle Anytime) */}
        <BusinessModelsSection />

        {/* 04 / INTERACTIVE FEATURE EXPLORER (37 Modules incl. Integrated Shop + All SSR SEO Links) */}
        <FeaturesBento />

        {/* 05 / INTERACTIVE LIVE WHITE-LABEL DOMAIN STUDIO */}
        <DomainConfigurator />

        {/* 06 / INTERACTIVE 4-STEP SETUP COCKPIT + ANIMATED SUBDOMAIN SIGNAL FLOW */}
        <PortalSetupSteps />

        {/* 07 / PRECISION TELEMETRY REVENUE & MARGIN CALCULATOR */}
        <section className="py-20 lg:py-28 bg-white dark:bg-[#060608] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionReveal>
              <RevenueCalculator />
            </MotionReveal>
          </div>
        </section>

        {/* 08 / OFFICIAL PARTNERS & LIVE EXAMPLE PORTAL: ECUFILE.EU (Cinematic Split) */}
        <section className="py-20 lg:py-28 bg-white dark:bg-[#09090d] text-zinc-950 dark:text-white border-b border-zinc-200 dark:border-white/10 relative overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 carbon-grid opacity-40 pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <MotionReveal className="lg:col-span-5 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-red-500">08 /</span>
                  <span className="h-px w-8 bg-zinc-300 dark:bg-white/20" />
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-400">
                    {isDe ? 'Offizielle Partner & Live-Beispielportal' : 'Official Partners & Live Example Portal'}
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06]">
                  {isDe
                    ? 'Mit TunerPortal gebaut – www.ecufile.eu.'
                    : 'Built with TunerPortal – www.ecufile.eu.'}
                </h2>
                <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {isDe
                    ? 'Sieh dir unsere Beispiel-Landingpage auf www.ecufile.eu an oder teste direkt den echten Kunden-/Userbereich live auf portal.ecufile.eu – genau so sieht dein eigenes White-Label-Portal aus.'
                    : 'Explore our live example landing page at www.ecufile.eu or test the real customer user area yourself at portal.ecufile.eu — this is exactly what your own white-label portal delivers.'}
                </p>
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 flex items-start gap-3 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    {isDe
                      ? 'Offizieller Partner & Beispielportal: www.ecufile.eu (sowie www.Deepxclusive.com und www.tunerfiles.eu) sind offizielle Partner auf derselben TunerPortal-Infrastruktur. Über portal.ecufile.eu kannst du den Kundenbereich jederzeit live ansehen und testen.'
                      : 'Official Partner & Example Portal: www.ecufile.eu (alongside www.Deepxclusive.com and www.tunerfiles.eu) are official partners running on the exact same TunerPortal software. Visit portal.ecufile.eu anytime to inspect and test the live customer user area.'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={SITE_CONFIG.referenceProject.customerPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors shadow-lg shadow-red-600/25"
                  >
                    {isDe ? 'Userbereich testen (portal.ecufile.eu)' : 'Test User Area (portal.ecufile.eu)'}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <a
                    href={SITE_CONFIG.referenceProject.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-zinc-100 dark:bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition-colors"
                  >
                    {isDe ? 'Beispiel-Landingpage (www.ecufile.eu)' : 'Example Landing Page (www.ecufile.eu)'}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <Link
                    href="/case-studies/ecufile"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-zinc-950 dark:text-white font-semibold text-sm transition-colors"
                  >
                    {isDe ? 'Case Study lesen' : 'Read Case Study'}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                  <Link
                    href="/powered-by-tunerportal"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-zinc-950 dark:text-white font-semibold text-sm transition-colors"
                  >
                    {isDe ? 'Powered by TunerPortal ansehen' : 'Explore Customer Showcase'}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </div>
              </MotionReveal>

              {/* Overlapping Dual-Window Real Reference Showcase */}
              <MotionReveal delay={100} className="lg:col-span-7">
                <div className="relative pb-10">
                  <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121218] shadow-2xl">
                    <div className="h-9 px-4 bg-white dark:bg-[#181820] border-b border-zinc-200 dark:border-white/10 flex items-center justify-between text-xs font-mono text-zinc-600 dark:text-zinc-400">
                      <a
                        href={SITE_CONFIG.referenceProject.customerPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-300 hover:text-emerald-500 transition-colors"
                      >
                        <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        https://portal.ecufile.eu
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>
                      <span className="text-[10px] uppercase text-zinc-600 dark:text-zinc-400">
                        {isDe ? 'Live-Testportal · Kundenbereich' : 'Live Test Portal · User Area'}
                      </span>
                    </div>
                    <Image
                      src="/screenshots/customer-dashboard.png"
                      alt="portal.ecufile.eu live customer test portal powered by TunerPortal"
                      width={1600}
                      height={950}
                      className="w-full h-auto block"
                    />
                  </div>
                  <a
                    href={SITE_CONFIG.referenceProject.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:block absolute -bottom-2 end-4 w-72 rounded-xl overflow-hidden border border-zinc-200 dark:border-white/20 hover:border-red-500/60 bg-white dark:bg-[#121218] shadow-2xl transition-colors"
                  >
                    <div className="h-6 px-3 bg-white dark:bg-[#181820] border-b border-zinc-200 dark:border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-700 dark:text-zinc-300">
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        www.ecufile.eu
                      </span>
                      <ExternalLink className="w-2.5 h-2.5 text-zinc-600 dark:text-zinc-400" />
                    </div>
                    <Image
                      src="/screenshots/admin-file-services.png"
                      alt="Official Partner www.ecufile.eu powered by TunerPortal"
                      width={600}
                      height={360}
                      className="w-full h-auto block"
                    />
                  </a>
                </div>
              </MotionReveal>
            </div>

            {/* Official Partners Strip */}
            <div className="mt-14 pt-10 border-t border-zinc-200 dark:border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-400">
                  {isDe ? 'Offizielle TunerPortal Partner & Beispiel-Portale' : 'Official TunerPortal Partners & Live Example Portals'}
                </p>
                <a
                  href={SITE_CONFIG.referenceProject.customerPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors"
                >
                  {isDe ? 'Kundenbereich direkt testen: portal.ecufile.eu →' : 'Test customer area live: portal.ecufile.eu →'}
                </a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SITE_CONFIG.officialPartners.map((partner) => (
                  <div
                    key={partner.url}
                    className="group rounded-2xl bg-zinc-50 dark:bg-white/[0.035] hover:bg-zinc-100 dark:hover:bg-white/[0.06] border border-zinc-200 dark:border-white/10 hover:border-red-500/40 p-5 transition-all flex flex-col justify-between gap-4"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                        {isDe ? partner.roleDe : partner.roleEn}
                      </span>
                      <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white tracking-tight">
                        {partner.displayDomain}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-200 dark:border-white/10">
                      <a
                        href={partner.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-950 dark:text-white hover:text-red-600 dark:hover:text-red-400 transition-colors"
                      >
                        {isDe ? 'Landingpage öffnen' : 'Visit Landing Page'}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      {'testPortalUrl' in partner && partner.testPortalUrl && (
                        <a
                          href={partner.testPortalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors"
                        >
                          {isDe ? 'Testportal (Userbereich)' : 'Live Test Portal'}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* POWERED BY TUNERPORTAL (Privacy-First Showcase) */}
        <HomepagePoweredBySection />

        {/* PRIVACY-SAFE INTERNATIONAL INFRASTRUCTURE MAP */}
        <GlobalNetworkMap />

        {/* 09 / FREE VIA API: INTERACTIVE LIVE DYNO & CHIPTUNING CONFIGURATOR (Lazy-Loaded) */}
        <DynoConfiguratorStudio embedded />

        {/* OPTIONAL EXTRAS: AUTO-MANAGED + API + HOSTED ADMIN PANEL */}
        <ServicesHighlight />

        {/* 10 / VERIFIED FAQ SECTION */}
        <section className="py-20 lg:py-24 bg-[#fafafa] dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400">
                    10 /
                  </span>
                  <span className="h-px w-8 bg-zinc-300 dark:bg-white/20" />
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500">
                    FAQ
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white">
                  {isDe ? 'Klare Antworten vor dem Start.' : 'Clear Answers Before You Launch.'}
                </h2>
              </div>
              <Link
                href="/faq"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline shrink-0"
              >
                {isDe ? `Alle ${FAQ_ITEMS.length} Fragen ansehen` : `View all ${FAQ_ITEMS.length} FAQs`}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>

            <FaqAccordion
              columns={2}
              items={featuredFaqs.map((f) => ({
                q: isDe ? f.qDe : f.qEn,
                a: isDe ? f.aDe : f.aEn,
              }))}
            />
          </div>
        </section>

        {/* ARCHITECTURAL FINAL CTA */}
        <section className="py-24 lg:py-32 bg-white dark:bg-[#060608] text-zinc-950 dark:text-white relative overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 carbon-grid opacity-50 pointer-events-none" />
          <div
            aria-hidden="true"
            className="absolute bottom-[-180px] left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-red-600/15 blur-[130px] pointer-events-none"
          />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.24em] text-red-600 dark:text-red-400 font-semibold mb-5">
              {tHome('brandSignature')}
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[1.04] mb-6">
              {isDe
                ? 'Starte heute deinen eigenen ECU-Fileservice.'
                : 'Create your own professional ECU file service today.'}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 mb-3 max-w-2xl mx-auto">
              {isDe
                ? `Powered by TunerPortal. 0 € Einrichtung · ${PRICING_CONFIG.minActivationEur} € Startguthaben (zzgl. MwSt., nutzbar) · integrierter Shop, WinOLS LUA & flexibel umschaltbare Abwicklung.`
                : `Powered by TunerPortal. €0 setup · €${PRICING_CONFIG.minActivationEur} activation balance (excl. VAT, usable) · integrated shop, WinOLS LUA & flexibly switchable fulfillment.`}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-8">
              {tHome('hero.ctaProcessNote')}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link
                href="/register"
                className="btn-shimmer inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-base transition-colors shadow-lg shadow-red-600/25"
              >
                {tHome('hero.ctaPrimary')}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] border border-zinc-200 dark:border-white/15 text-zinc-950 dark:text-white font-semibold text-base transition-colors"
              >
                {tHome('hero.ctaDemo')}
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-zinc-200 dark:border-white/15 hover:border-[#25D366]/60 text-zinc-800 dark:text-zinc-200 font-semibold text-base transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                {tHome('hero.ctaWhatsapp')}
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
