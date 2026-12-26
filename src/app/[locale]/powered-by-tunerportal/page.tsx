import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Database,
  Download,
  ExternalLink,
  EyeOff,
  FileSearch,
  GitBranch,
  Globe2,
  KeyRound,
  Layers,
  Lock,
  PlayCircle,
  ShieldCheck,
  Sliders,
  Sparkles,
  UploadCloud,
  UserCog,
  Webhook,
} from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { ShowcaseGalleryClient } from '@/components/showcase/ShowcaseGalleryClient';
import { ShowcaseOptInCard } from '@/components/showcase/ShowcaseOptInCard';
import { SITE_CONFIG, SITE_URL } from '@/config/site';
import { buildBreadcrumbSchema, buildPageMetadata } from '@/lib/seo';
import { getPublicShowcaseData } from '@/lib/showcase/store';
import { ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES } from '@/lib/showcase/illustrativeTemplates';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Showcase' });

  return buildPageMetadata({
    locale,
    path: '/powered-by-tunerportal',
    title: t('metaTitle'),
    description: t('metaDescription'),
    ogImage: `/api/og/showcase?locale=${locale}`,
    keywords: [
      'White Label Tuning Portal',
      'ECU File Service Software',
      'Tuning Portal Examples',
      'White Label Tuning Portal Examples',
      'ECU File Service API',
      'Automated Tuning API',
      'Chiptuning API Integration',
      'Private Label Tuning Portal',
      'Confidential White Label Software',
      'WinOLS Automation API',
    ],
  });
}

export default async function PoweredByTunerPortalPage() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'Showcase' });

  const showcaseData = await getPublicShowcaseData();
  const canonicalUrl = `${SITE_URL}/${locale}/powered-by-tunerportal`;

  // PHASE 18 — Privacy-Safe Structured Data.
  // - Never expose confidential customer names, domains, or fictional Organization entities.
  // - Populate ItemList ONLY with visible approved public examples (omit if empty).
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `/${locale}` },
    { name: t('breadcrumbLabel'), url: `/${locale}/powered-by-tunerportal` },
  ]);

  const itemListElements: Record<string, unknown>[] = [];
  let pos = 1;

  for (const anon of showcaseData.anonymousImplementations) {
    itemListElements.push({
      '@type': 'ListItem',
      position: pos++,
      name: t(
        anon.businessCategory === 'ecu_file_service_provider'
          ? 'bizCatFileServiceProvider'
          : anon.businessCategory === 'tuning_dealer_network'
            ? 'bizCatDealerNetwork'
            : anon.businessCategory === 'chiptuning_workshop'
              ? 'bizCatChiptuningWorkshop'
              : anon.businessCategory === 'automotive_software_platform'
                ? 'bizCatSoftwarePlatform'
                : 'bizCatPerformanceTuning'
      ),
      description:
        anon.localizedDescriptions[locale] || anon.description || t('defaultAnonymousDesc'),
      url: `${SITE_URL}/${locale}${anon.ctaRoute}`,
    });
  }

  for (const partner of showcaseData.publicPartners) {
    itemListElements.push({
      '@type': 'ListItem',
      position: pos++,
      name: partner.companyName,
      description: partner.localizedDescriptions[locale] || partner.description,
      url: partner.publicCustomerUrl,
    });
  }

  for (const own of showcaseData.ownProjects) {
    itemListElements.push({
      '@type': 'ListItem',
      position: pos++,
      name: own.projectName,
      description: own.localizedDescriptions[locale] || own.description,
      url: own.publicCustomerUrl,
    });
  }

  // If in illustrative mode, list visible architectural solution examples pointing strictly to TunerPortal routes
  if (itemListElements.length === 0) {
    for (const tpl of ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES) {
      itemListElements.push({
        '@type': 'ListItem',
        position: pos++,
        name: t(tpl.titleKey),
        description: t(tpl.descKey),
        url: `${SITE_URL}/${locale}${tpl.ctaRoute}`,
      });
    }
  }

  const collectionSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: t('heroTitle'),
    description: t('metaDescription'),
    url: canonicalUrl,
    inLanguage: locale,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  if (itemListElements.length > 0) {
    collectionSchema.mainEntity = {
      '@type': 'ItemList',
      name: t('schemaItemListName'),
      numberOfItems: itemListElements.length,
      itemListElement: itemListElements,
    };
  }

  const safeSerialize = (obj: unknown) =>
    JSON.stringify(obj).replace(/</g, '\\u003c');

  // PHASE 15 — Accurate White Label vs API vs Hybrid Comparison including Confidentiality rows
  const comparisonRows = [
    {
      feature: t('cmpOwnBrand'),
      wl: t('lblIncluded'),
      api: t('lblCustomerManaged'),
      hyb: t('lblIncluded'),
    },
    {
      feature: t('cmpOwnDomain'),
      wl: t('lblIncluded'),
      api: t('lblCustomerManaged'),
      hyb: t('lblIncluded'),
    },
    {
      feature: t('cmpCustomerPortal'),
      wl: t('lblIncluded'),
      api: t('lblCustomerManaged'),
      hyb: t('lblOptional'),
    },
    {
      feature: t('cmpExistingWebsite'),
      wl: t('lblOptional'),
      api: t('lblIncluded'),
      hyb: t('lblIncluded'),
    },
    {
      feature: t('cmpCustomFrontend'),
      wl: t('lblOptional'),
      api: t('lblCustomerManaged'),
      hyb: t('lblAvailable'),
    },
    {
      feature: t('cmpEcuProcessing'),
      wl: t('lblIncluded'),
      api: t('lblIncluded'),
      hyb: t('lblIncluded'),
    },
    {
      feature: t('cmpAutomatedDelivery'),
      wl: t('lblIncluded'),
      api: t('lblIncluded'),
      hyb: t('lblIncluded'),
    },
    {
      feature: t('cmpPaymentManagement'),
      wl: t('lblIncluded'),
      api: t('lblCustomerManaged'),
      hyb: t('lblOptional'),
    },
    {
      feature: t('cmpWinolsIntegration'),
      wl: t('lblAvailable'),
      api: t('lblAvailable'),
      hyb: t('lblAvailable'),
    },
    {
      feature: t('cmpResellerManagement'),
      wl: t('lblIncluded'),
      api: t('lblIntegrationDependent'),
      hyb: t('lblAvailable'),
    },
    {
      feature: t('cmpCustomerManagement'),
      wl: t('lblIncluded'),
      api: t('lblCustomerManaged'),
      hyb: t('lblOptional'),
    },
    {
      feature: t('cmpApiAccess'),
      wl: t('lblAvailable'),
      api: t('lblIncluded'),
      hyb: t('lblIncluded'),
    },
    {
      feature: t('cmpCustomWorkflows'),
      wl: t('lblOptional'),
      api: t('lblIncluded'),
      hyb: t('lblIncluded'),
    },
    {
      feature: t('cmpConfidentialRelationship'),
      wl: t('lblIncluded'),
      api: t('lblIncluded'),
      hyb: t('lblIncluded'),
    },
    {
      feature: t('cmpPublicReferenceParticipation'),
      wl: t('lblOptional'),
      api: t('lblOptional'),
      hyb: t('lblOptional'),
    },
  ];

  const workflowSteps = [
    { icon: UploadCloud, title: t('wfStep1Title'), desc: t('wfStep1Desc') },
    { icon: FileSearch, title: t('wfStep2Title'), desc: t('wfStep2Desc') },
    { icon: Database, title: t('wfStep3Title'), desc: t('wfStep3Desc') },
    { icon: Cpu, title: t('wfStep4Title'), desc: t('wfStep4Desc') },
    { icon: UserCog, title: t('wfStep5Title'), desc: t('wfStep5Desc') },
    { icon: Download, title: t('wfStep6Title'), desc: t('wfStep6Desc') },
  ];

  const privacyBenefits = [
    { icon: Building2, title: t('privacyCard1Title'), desc: t('privacyCard1Desc') },
    { icon: EyeOff, title: t('privacyCard2Title'), desc: t('privacyCard2Desc') },
    { icon: Webhook, title: t('privacyCard3Title'), desc: t('privacyCard3Desc') },
    { icon: Sliders, title: t('privacyCard4Title'), desc: t('privacyCard4Desc') },
  ];

  const visibleStatCards = [
    showcaseData.stats.activeIntegrationsLabel
      ? { label: t('statActiveIntegrations'), val: showcaseData.stats.activeIntegrationsLabel }
      : null,
    showcaseData.stats.whiteLabelLabel
      ? { label: t('statWhiteLabel'), val: showcaseData.stats.whiteLabelLabel }
      : null,
    showcaseData.stats.apiAutomationLabel
      ? { label: t('statApiIntegrations'), val: showcaseData.stats.apiAutomationLabel }
      : null,
    showcaseData.stats.hybridLabel
      ? { label: t('statHybridSolutions'), val: showcaseData.stats.hybridLabel }
      : null,
    showcaseData.stats.regionsCountLabel
      ? { label: t('statRegionsRepresented'), val: showcaseData.stats.regionsCountLabel }
      : null,
  ].filter(Boolean) as { label: string; val: string }[];

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeSerialize(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeSerialize(collectionSchema) }}
      />

      <SiteNav />

      <main>
        {/* PHASE 9 — PRIVACY-FIRST HERO SECTION */}
        <section className="relative bg-white dark:bg-[#060608] border-b border-zinc-200 dark:border-white/10 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 carbon-grid opacity-40 pointer-events-none"
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-16 lg:pb-24 relative z-10">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-zinc-500 mb-8"
            >
              <Link
                href="/"
                className="hover:text-zinc-950 dark:hover:text-white transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-zinc-900 dark:text-white font-medium">
                {t('breadcrumbLabel')}
              </span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-red-600/10 border border-red-600/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-red-600 dark:text-red-400">
                    {t('eyebrow')}
                  </span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.04] text-zinc-950 dark:text-white">
                  {t('heroTitle')}
                </h1>

                <p className="font-display text-lg sm:text-xl font-semibold text-zinc-800 dark:text-zinc-200">
                  {t('heroSupportingHeadline')}
                </p>

                <p className="font-mono text-xs sm:text-sm font-semibold tracking-[0.06em] text-zinc-800 dark:text-zinc-200 border-s-2 border-red-600 ps-3.5">
                  {t('brandPositioningLine')}
                </p>

                <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                  {t('heroBody1')}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                  {t('heroBody2')}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/register"
                    className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors shadow-lg shadow-red-600/20"
                  >
                    {t('ctaCreateFreePortal')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/api-integration"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-semibold text-sm hover:opacity-90 transition-opacity"
                  >
                    <Webhook className="w-4 h-4" />
                    {t('ctaExploreApi')}
                  </Link>
                  <Link
                    href="/demo"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-zinc-900 dark:text-white font-semibold text-sm transition-colors"
                  >
                    <PlayCircle className="w-4 h-4 text-red-500" />
                    {t('ctaWatchDemo')}
                  </Link>
                </div>

                {/* PHASE 9 — Verified Trust Badges */}
                <div className="flex flex-wrap gap-2 pt-3 border-t border-zinc-200 dark:border-white/10">
                  {[
                    t('trustWhiteLabel'),
                    t('trustApiAutomation'),
                    t('trustConfidentiality'),
                    t('trustCustomBranding'),
                    t('trustAutomatedWorkflows'),
                  ].map((badge) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 font-mono text-[11px] font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      {badge}
                    </span>
                  ))}
                </div>
              </div>

              {/* Privacy-First Ecosystem Architecture Visual */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0f1015] p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-white/10">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                      {t('ecosystemHeader')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                      <Lock className="w-3 h-3" />
                      {t('confidentialByDefaultShort')}
                    </span>
                  </div>

                  {[
                    {
                      icon: Building2,
                      color: 'text-emerald-600 dark:text-emerald-400',
                      bg: 'bg-emerald-500/10 border-emerald-500/25',
                      title: t('catWhiteLabelTitle'),
                      desc: t('catWhiteLabelShort'),
                    },
                    {
                      icon: Cpu,
                      color: 'text-sky-600 dark:text-sky-400',
                      bg: 'bg-sky-500/10 border-sky-500/25',
                      title: t('catApiOnlyTitle'),
                      desc: t('catApiOnlyShort'),
                    },
                    {
                      icon: Layers,
                      color: 'text-purple-600 dark:text-purple-400',
                      bg: 'bg-purple-500/10 border-purple-500/25',
                      title: t('catHybridTitle'),
                      desc: t('catHybridShort'),
                    },
                  ].map((node) => {
                    const Icon = node.icon;
                    return (
                      <div
                        key={node.title}
                        className="flex items-start gap-3.5 p-4 rounded-xl bg-white dark:bg-[#15161e] border border-zinc-200 dark:border-white/10"
                      >
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${node.bg} ${node.color}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-display font-bold text-sm text-zinc-950 dark:text-white">
                            {node.title}
                          </p>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 leading-relaxed">
                            {node.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  <div className="p-3.5 rounded-xl bg-red-600/10 border border-red-600/25 flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-red-700 dark:text-red-300">
                      TunerPortal ECU &amp; Automation Engine
                    </span>
                    <ShieldCheck className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PHASE 10 — CUSTOMER CONFIDENTIALITY AS A COMPETITIVE ADVANTAGE */}
        <section className="py-16 lg:py-24 bg-[#fafafa] dark:bg-[#09090d] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-12 space-y-3">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                <KeyRound className="w-3.5 h-3.5" />
                {t('privacySectionEyebrow')}
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.08]">
                {t('privacySectionTitle')}
              </h2>
              <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t('privacySectionBody')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {privacyBenefits.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] p-6 space-y-3 shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* PHASE 11 — PRIVACY-SAFE AGGREGATE STATISTICS (Shown ONLY when verified & above threshold) */}
        {visibleStatCards.length > 0 && (
          <section className="py-12 bg-white dark:bg-[#0b0b10] border-b border-zinc-200 dark:border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
                    {t('statsEyebrow')}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white mt-1">
                    {t('statsTitle')}
                  </h2>
                </div>
                <p className="text-xs text-zinc-500 max-w-md">{t('statsDisclaimer')}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {visibleStatCards.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-zinc-50 dark:bg-[#111116] border border-zinc-200 dark:border-white/10 p-5 text-center"
                  >
                    <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white tabular-nums">
                      {stat.val}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mt-1.5">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* PHASE 6, 7, 8 & 13 — ANONYMOUS IMPLEMENTATION GALLERY */}
        <section className="py-20 lg:py-24 bg-[#fafafa] dark:bg-[#07070a] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
                {t('galleryEyebrow')}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white mt-2">
                {t('galleryTitle')}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                {t('gallerySubtitle')}
              </p>
            </div>

            <ShowcaseGalleryClient
              anonymousImplementations={showcaseData.anonymousImplementations}
              publicPartners={showcaseData.publicPartners}
              ownProjects={showcaseData.ownProjects}
            />
          </div>
        </section>

        {/* PHASE 5 — COMPANY-OWNED TECHNOLOGY SHOWCASE (Strictly separated from independent customers) */}
        <section className="py-16 lg:py-24 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10 space-y-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                {t('ownProjectsEyebrow')}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                {t('ownProjectsTitle')}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t('ownProjectsSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Verified Company-Owned Live Platform: ECUFile.eu (Explicitly disclosed ownership by DEEPXCLUSIVE SARLS) */}
              <article className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="relative aspect-[16/9] bg-zinc-900 border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                    <Image
                      src="/screenshots/customer-dashboard.png"
                      alt="ECUFile.eu company-owned technology showcase built with TunerPortal"
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-top"
                    />
                    <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-amber-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                        {t('ownBadgeCompanyProject')}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-black/75 text-emerald-300 font-mono text-[10px] font-bold uppercase tracking-wider border border-white/15">
                        {t('ownBadgeLivePlatform')}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                        {SITE_CONFIG.referenceProject.name}
                      </h3>
                      <span className="font-mono text-xs text-zinc-500">
                        {SITE_CONFIG.referenceProject.displayDomain}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {t('ecufileOwnProjectDesc')}
                    </p>
                    <p className="text-[11px] font-mono text-zinc-500">
                      {t('ownProjectOwnershipNote')}
                    </p>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-zinc-200 dark:border-white/10 flex flex-wrap items-center gap-4 bg-white dark:bg-white/[0.02]">
                  <a
                    href={SITE_CONFIG.referenceProject.customerPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                  >
                    {t('visitDemoPlatform')}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <Link
                    href="/case-studies/ecufile"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                  >
                    {t('readCaseStudy')}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>

              {/* Additional Admin-Verified OWN_PROJECT entries OR Official Interactive Demo Card */}
              {showcaseData.ownProjects.length > 0 ? (
                showcaseData.ownProjects.map((proj) => (
                  <article
                    key={proj.slug}
                    className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/9] bg-zinc-900 border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                        <Image
                          src={proj.previewImage || '/screenshots/admin-file-services.png'}
                          alt={`${proj.projectName} — Technology Showcase`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover object-top"
                        />
                        <span className="absolute top-3 start-3 px-2.5 py-1 rounded-full bg-amber-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                          {t('ownBadgeTechShowcase')}
                        </span>
                      </div>
                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                            {proj.projectName}
                          </h3>
                          <span className="font-mono text-xs text-zinc-500">
                            {proj.displayDomain}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {proj.localizedDescriptions[locale] || proj.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 py-4 border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
                      <a
                        href={proj.publicCustomerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                      >
                        {t('visitDemoPlatform')}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                ))
              ) : (
                <article className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-[16/9] bg-zinc-900 border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                      <Image
                        src="/screenshots/admin-file-services.png"
                        alt="TunerPortal official interactive demonstration environment"
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover object-top"
                      />
                      <span className="absolute top-3 start-3 px-2.5 py-1 rounded-full bg-red-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                        {t('ownBadgeOfficialDemo')}
                      </span>
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                          {t('officialDemoTitle')}
                        </h3>
                        <span className="font-mono text-xs text-zinc-500">tunerportal.com</span>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {t('officialDemoDesc')}
                      </p>
                      <p className="text-[11px] font-mono text-zinc-500">
                        {t('ownProjectOwnershipNote')}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-zinc-200 dark:border-white/10 flex flex-wrap items-center gap-4 bg-white dark:bg-white/[0.02]">
                    <Link
                      href="/demo"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                    >
                      {t('ctaWatchDemo')}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/dyno-configurator"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                    >
                      {t('featDynoConfigurator')}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* PHASE 12 — PRIVACY-SAFE INTERNATIONAL PRESENCE (Broad Regions Only, Zero Customer Pins) */}
        <section className="py-16 lg:py-20 bg-[#fafafa] dark:bg-[#07070a] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
                  <Globe2 className="w-4 h-4" />
                  {t('globalPresenceEyebrow')}
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {t('globalPresenceTitle')}
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {t('globalPresenceBody')}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 shrink-0">
                {(
                  showcaseData.publishedRegions.length >= 2
                    ? showcaseData.publishedRegions
                    : [
                        'Western Europe',
                        'Central Europe',
                        'Northern Europe',
                        'Southern Europe',
                        'North America',
                        'Asia-Pacific',
                      ]
                ).map((region) => (
                  <div
                    key={region}
                    className="px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                    <span>{region}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PHASE 14 — DEDICATED API AUTOMATION MARKETING SECTION */}
        <section className="py-20 lg:py-28 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#101016] p-8 sm:p-12 lg:p-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/25 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">
                    <Webhook className="w-3.5 h-3.5" />
                    {t('apiSectionEyebrow')}
                  </span>

                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                    {t('apiSectionTitle')}
                  </h2>

                  <p className="font-display text-lg font-semibold text-red-600 dark:text-red-400">
                    {t('apiSectionSubtitle')}
                  </p>

                  <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {t('apiSectionBody1')}
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {t('apiSectionBody2')}
                  </p>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href="/api-integration"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
                    >
                      {t('ctaExploreApi')}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-zinc-300 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-zinc-950 dark:text-white text-sm font-semibold transition-colors"
                    >
                      {t('ctaContactTeam')}
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    t('apiHighlight1'),
                    t('apiHighlight2'),
                    t('apiHighlight3'),
                    t('apiHighlight4'),
                    t('apiHighlight5'),
                    t('apiHighlight6'),
                    t('apiHighlight7'),
                    t('apiHighlight8'),
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 p-4 rounded-xl bg-white dark:bg-[#15161f] border border-zinc-200 dark:border-white/10 text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PHASE 15 — WHITE LABEL VS API VS HYBRID COMPARISON MATRIX */}
        <section className="py-20 lg:py-24 bg-[#fafafa] dark:bg-[#07070a] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
                {t('compareEyebrow')}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white mt-2">
                {t('compareTitle')}
              </h2>
            </div>

            <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] overflow-x-auto shadow-sm">
              <table className="w-full text-start text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] font-mono text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                    <th className="p-4 text-start">{t('colFeature')}</th>
                    <th className="p-4 text-start text-emerald-700 dark:text-emerald-400">
                      {t('colWhiteLabel')}
                    </th>
                    <th className="p-4 text-start text-sky-700 dark:text-sky-400">
                      {t('colApiIntegration')}
                    </th>
                    <th className="p-4 text-start text-purple-700 dark:text-purple-400">
                      {t('colHybridSolution')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70 dark:divide-white/5">
                  {comparisonRows.map((row) => (
                    <tr
                      key={row.feature}
                      className="hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="p-4 font-medium text-zinc-950 dark:text-white">
                        {row.feature}
                      </td>
                      <td className="p-4 text-zinc-700 dark:text-zinc-300">{row.wl}</td>
                      <td className="p-4 text-zinc-700 dark:text-zinc-300">{row.api}</td>
                      <td className="p-4 text-zinc-700 dark:text-zinc-300">{row.hyb}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* AUTOMATION WORKFLOW VISUALIZATION */}
        <section className="py-20 lg:py-24 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-12">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
                {t('workflowEyebrow')}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white mt-2">
                {t('workflowTitle')}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                {t('workflowNote')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {workflowSteps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="relative rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-red-600/10 border border-red-600/25 flex items-center justify-center text-red-600 dark:text-red-400">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-zinc-400">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 flex items-start gap-3 text-xs text-zinc-600 dark:text-zinc-400">
              <GitBranch className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{t('workflowFallbackDisclaimer')}</span>
            </div>
          </div>
        </section>

        {/* VOLUNTARY CUSTOMER OPT-IN */}
        <section className="py-16 lg:py-20 bg-[#fafafa] dark:bg-[#07070a] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <ShowcaseOptInCard />
          </div>
        </section>

        {/* INTERNAL SEO LINKING CLUSTER */}
        <section className="py-14 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 mb-4">
              {t('relatedPagesTitle')}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {(
                [
                  ['/white-label-tuning-portal', 'White Label Tuning Portal'],
                  ['/ecu-file-service', 'ECU File Service'],
                  ['/tuning-portal-software', 'Tuning Portal Software'],
                  ['/winols-automation', 'WinOLS Automation'],
                  ['/automated-file-service', 'Automated File Service'],
                  ['/api-integration', 'API Integration'],
                  ['/reseller-management', 'Reseller Management'],
                  ['/features', t('linkFeatures')],
                  ['/pricing', t('linkPricing')],
                  ['/case-studies/ecufile', 'Case Study: ECUFile.eu'],
                ] as const
              ).map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] hover:border-red-500/40 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
                >
                  {label}
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* PHASE 28 — FINAL CONVERSION SECTION */}
        <section className="py-20 lg:py-28 bg-zinc-950 text-white relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 carbon-grid opacity-30 pointer-events-none"
          />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-red-400">
              {t('finalTagline')}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              {t('finalTitle')}
            </h2>
            <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
              {t('finalBody')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/register"
                className="btn-shimmer inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors shadow-lg shadow-red-600/25"
              >
                {t('ctaCreateFreePortal')}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/api-integration"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.10] text-white font-semibold text-sm transition-colors"
              >
                {t('ctaExploreApiAutomation')}
              </Link>
            </div>
            <p className="text-xs font-mono text-zinc-400 pt-2 flex items-center justify-center gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{t('finalTrustMessage')}</span>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
