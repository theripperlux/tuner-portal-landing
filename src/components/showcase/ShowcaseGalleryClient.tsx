'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  ArrowRight,
  Building2,
  Cpu,
  ExternalLink,
  Globe2,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  AnonymousBusinessCategory,
  AnonymousUserSizeRange,
  BroadRegion,
  InternalShowcaseCtaRoute,
  OwnProjectBadge,
  PublicAnonymousImplementation,
  PublicIntegrationType,
  PublicOwnProject,
  PublicPartnerReference,
  VerifiedPublicFeature,
} from '@/lib/showcase/types';
import { ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES } from '@/lib/showcase/illustrativeTemplates';
import { trackEvent } from '@/lib/analytics';

type CategoryFilter =
  | 'ALL'
  | 'FULL_WHITE_LABEL'
  | 'API_ONLY'
  | 'HYBRID'
  | 'OWN_PROJECT';

interface Props {
  anonymousImplementations: PublicAnonymousImplementation[];
  publicPartners: PublicPartnerReference[];
  ownProjects: PublicOwnProject[];
}

const CATEGORY_TRANSLATION_KEY: Record<AnonymousBusinessCategory, string> = {
  performance_tuning_company: 'bizCatPerformanceTuning',
  ecu_file_service_provider: 'bizCatFileServiceProvider',
  tuning_dealer_network: 'bizCatDealerNetwork',
  chiptuning_workshop: 'bizCatChiptuningWorkshop',
  automotive_software_platform: 'bizCatSoftwarePlatform',
};

const FEATURE_TRANSLATION_KEY: Record<VerifiedPublicFeature, string> = {
  winols_lua: 'featWinolsLua',
  evc_integration: 'featEvcIntegration',
  automated_delivery: 'featAutomatedDelivery',
  intelligent_file_matching: 'featIntelligentMatching',
  api_integration: 'featApiIntegration',
  custom_branding: 'featCustomBranding',
  reseller_management: 'featResellerManagement',
  payment_integration: 'featPaymentIntegration',
  dyno_configurator: 'featDynoConfigurator',
};

const CTA_LABEL_BY_ROUTE: Record<InternalShowcaseCtaRoute, string> = {
  '/white-label-tuning-portal': 'ctaExploreWhiteLabel',
  '/api-integration': 'ctaExploreApi',
  '/winols-automation': 'ctaExploreWinols',
  '/automated-file-service': 'ctaDiscoverAutomatedDelivery',
  '/reseller-management': 'ctaExploreReseller',
};

const OWN_BADGE_KEY: Record<OwnProjectBadge, string> = {
  TECHNOLOGY_SHOWCASE: 'ownBadgeTechShowcase',
  OFFICIAL_DEMO: 'ownBadgeOfficialDemo',
  COMPANY_PROJECT: 'ownBadgeCompanyProject',
  LIVE_PLATFORM: 'ownBadgeLivePlatform',
};

const SIZE_RANGE_KEY: Record<AnonymousUserSizeRange, string> = {
  '1_49': 'sizeRange_1_49',
  '50_99': 'sizeRange_50_99',
  '100_249': 'sizeRange_100_249',
  '250_499': 'sizeRange_250_499',
  '500_999': 'sizeRange_500_999',
  '1000_2499': 'sizeRange_1000_2499',
  '2500_4999': 'sizeRange_2500_4999',
  '5000_plus': 'sizeRange_5000_plus',
};

const REGION_TRANSLATION_KEY: Record<BroadRegion, string> = {
  'Western Europe': 'regionWesternEurope',
  'Central Europe': 'regionCentralEurope',
  'Northern Europe': 'regionNorthernEurope',
  'Southern Europe': 'regionSouthernEurope',
  'North America': 'regionNorthAmerica',
  'Asia-Pacific': 'regionAsiaPacific',
  International: 'regionInternational',
};

function IntegrationBadge({
  type,
  label,
}: {
  type: PublicIntegrationType;
  label: string;
}) {
  if (type === 'API_ONLY') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
        <Cpu className="w-3 h-3" />
        {label}
      </span>
    );
  }
  if (type === 'HYBRID') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
        <Layers className="w-3 h-3" />
        {label}
      </span>
    );
  }
  if (type === 'INTERNAL_PROJECT') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
        <Sparkles className="w-3 h-3" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
      <Building2 className="w-3 h-3" />
      {label}
    </span>
  );
}

/**
 * PHASE 6, 7, 8, 13 & 22 — Privacy-First Implementation Gallery.
 *
 * - Displays verified ANONYMOUS implementations without company names, domains, logos,
 *   or external customer URLs (using generic TunerPortal UI previews and internal product CTAs).
 * - Displays explicitly authorized PUBLIC_PARTNER entries only when approved.
 * - Falls back to clearly labeled ILLUSTRATIVE ARCHITECTURE TEMPLATES when 0 anonymous
 *   customer records are currently active — never pretending templates are real customers.
 * - Hides every filter tab that has 0 matching items (no empty filters).
 * - Removes public company-name search for anonymous records.
 */
export function ShowcaseGalleryClient({
  anonymousImplementations,
  publicPartners,
  ownProjects,
}: Props) {
  const locale = useLocale();
  const t = useTranslations('Showcase');

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');

  useEffect(() => {
    trackEvent('showcase_viewed', { locale, location: 'powered_by_tunerportal' });
  }, [locale]);

  const usingIllustrativeMode =
    anonymousImplementations.length === 0 && publicPartners.length === 0;

  // Build available broad category filters — strictly omit any category with 0 items (PHASE 13)
  const availableFilters = useMemo(() => {
    let wlCount = 0;
    let apiCount = 0;
    let hybridCount = 0;

    if (usingIllustrativeMode) {
      for (const tpl of ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES) {
        if (tpl.integrationType === 'FULL_WHITE_LABEL') wlCount += 1;
        else if (tpl.integrationType === 'API_ONLY') apiCount += 1;
        else if (tpl.integrationType === 'HYBRID') hybridCount += 1;
      }
    } else {
      for (const item of anonymousImplementations) {
        if (item.integrationType === 'FULL_WHITE_LABEL') wlCount += 1;
        else if (item.integrationType === 'API_ONLY') apiCount += 1;
        else if (item.integrationType === 'HYBRID') hybridCount += 1;
      }
      for (const partner of publicPartners) {
        if (partner.integrationType === 'FULL_WHITE_LABEL') wlCount += 1;
        else if (partner.integrationType === 'API_ONLY') apiCount += 1;
        else if (partner.integrationType === 'HYBRID') hybridCount += 1;
      }
    }

    const tabs: { key: CategoryFilter; label: string }[] = [
      { key: 'ALL', label: t('filterAllSolutions') },
    ];
    if (wlCount > 0) tabs.push({ key: 'FULL_WHITE_LABEL', label: t('filterWhiteLabel') });
    if (apiCount > 0) tabs.push({ key: 'API_ONLY', label: t('filterApiAutomation') });
    if (hybridCount > 0) tabs.push({ key: 'HYBRID', label: t('filterHybrid') });
    if (ownProjects.length > 0) {
      tabs.push({ key: 'OWN_PROJECT', label: t('filterTechnologyShowcases') });
    }
    return tabs;
  }, [anonymousImplementations, publicPartners, ownProjects, usingIllustrativeMode, t]);

  const badgeLabel = (type: PublicIntegrationType) => {
    if (type === 'API_ONLY') return t('badgeApiOnly');
    if (type === 'HYBRID') return t('badgeHybrid');
    if (type === 'INTERNAL_PROJECT') return t('badgeInternal');
    return t('badgeFullWhiteLabel');
  };

  const filteredAnonymous = useMemo(() => {
    if (categoryFilter === 'OWN_PROJECT') return [];
    if (categoryFilter === 'ALL') return anonymousImplementations;
    return anonymousImplementations.filter((item) => item.integrationType === categoryFilter);
  }, [anonymousImplementations, categoryFilter]);

  const filteredPartners = useMemo(() => {
    if (categoryFilter === 'OWN_PROJECT') return [];
    if (categoryFilter === 'ALL') return publicPartners;
    return publicPartners.filter((item) => item.integrationType === categoryFilter);
  }, [publicPartners, categoryFilter]);

  const filteredTemplates = useMemo(() => {
    if (!usingIllustrativeMode || categoryFilter === 'OWN_PROJECT') return [];
    if (categoryFilter === 'ALL') return ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES;
    return ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES.filter(
      (item) => item.integrationType === categoryFilter
    );
  }, [usingIllustrativeMode, categoryFilter]);

  const showOwnProjectsInGrid =
    categoryFilter === 'OWN_PROJECT' && ownProjects.length > 0;

  return (
    <div className="space-y-8">
      {/* Privacy Notice Banner */}
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] p-4 sm:p-5 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <p className="font-semibold text-zinc-950 dark:text-white mb-0.5">
            {t('privacyNoticeTitle')}
          </p>
          <p>{t('privacyNoticeBody')}</p>
        </div>
      </div>

      {/* Illustrative Mode Disclosure (shown honestly only when 0 live anonymous items are published yet) */}
      {usingIllustrativeMode && (
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-red-500 shrink-0" />
          <span>{t('illustrativeModeNotice')}</span>
        </div>
      )}

      {/* PHASE 13 — Privacy-Safe Broad Category Filters (Empty Categories Hidden, Zero Search Leak) */}
      {availableFilters.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('filterAriaLabel')}>
          {availableFilters.map((tab) => {
            const active = categoryFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategoryFilter(tab.key);
                  trackEvent('showcase_filter_used', { locale, category: tab.key });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider border transition-all ${
                  active
                    ? 'bg-red-600 border-red-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#111116] border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/25'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* VERIFIED ANONYMOUS IMPLEMENTATIONS */}
      {filteredAnonymous.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnonymous.map((item) => {
            const desc =
              item.localizedDescriptions[locale] ||
              item.description ||
              t('defaultAnonymousDesc');
            return (
              <article
                key={item.publicId}
                className="group rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] hover:border-red-500/40 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div>
                  {/* Generic TunerPortal Demonstration Preview (Zero Customer Screenshots) */}
                  <div className="relative aspect-[16/10] bg-zinc-100 dark:bg-[#0c0d12] border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                    <Image
                      src={item.previewImage}
                      alt={t(CATEGORY_TRANSLATION_KEY[item.businessCategory])}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                    />
                    <div className="absolute top-3 start-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                      <Lock className="w-3 h-3 text-emerald-400" />
                      {t('confidentialClientLabel')}
                    </div>
                  </div>

                  <div className="p-5 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {item.integrationType && (
                        <IntegrationBadge
                          type={item.integrationType}
                          label={badgeLabel(item.integrationType)}
                        />
                      )}
                      {item.broadRegion && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          <Globe2 className="w-3 h-3" />
                          {t(REGION_TRANSLATION_KEY[item.broadRegion])}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white leading-snug">
                      {t(CATEGORY_TRANSLATION_KEY[item.businessCategory])}
                    </h3>

                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {desc}
                    </p>

                    {item.userSizeRange && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 font-mono text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                        <Users className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span>{t(SIZE_RANGE_KEY[item.userSizeRange])}</span>
                      </div>
                    )}

                    {item.approvedFeatures.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.approvedFeatures.map((feat) => (
                          <span
                            key={feat}
                            className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 font-mono text-[10px] text-zinc-700 dark:text-zinc-300"
                          >
                            {t(FEATURE_TRANSLATION_KEY[feat])}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* PHASE 22 — Internal Product Route CTA (Zero External Customer Links) */}
                <div className="px-5 py-4 border-t border-zinc-200/80 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.02]">
                  <Link
                    href={item.ctaRoute}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                  >
                    {t(CTA_LABEL_BY_ROUTE[item.ctaRoute])}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* EXPLICITLY AUTHORIZED PUBLIC PARTNERS (ONLY WHEN NAMED PUBLICATION IS APPROVED) */}
      {filteredPartners.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
            {t('approvedPartnersHeading')}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPartners.map((partner) => {
              const desc = partner.localizedDescriptions[locale] || partner.description;
              return (
                <article
                  key={partner.slug}
                  className="group rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] hover:border-red-500/40 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-zinc-100 dark:bg-[#0c0d12] border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                      <Image
                        src={partner.previewImage || '/screenshots/customer-dashboard.png'}
                        alt={`${partner.companyName} — ${badgeLabel(partner.integrationType)}`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover object-top"
                      />
                      <div className="absolute top-3 start-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600/90 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                        <ShieldCheck className="w-3 h-3" />
                        {t('approvedPartnerBadge')}
                      </div>
                    </div>
                    <div className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <IntegrationBadge
                          type={partner.integrationType}
                          label={badgeLabel(partner.integrationType)}
                        />
                        {partner.broadRegion && (
                          <span className="font-mono text-[10px] text-zinc-500">
                            {t(REGION_TRANSLATION_KEY[partner.broadRegion])}
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                        {partner.companyName}
                      </h4>
                      {desc && (
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {desc}
                        </p>
                      )}
                      {partner.approvedFeatures.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {partner.approvedFeatures.map((feat) => (
                            <span
                              key={feat}
                              className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 font-mono text-[10px] text-zinc-700 dark:text-zinc-300"
                            >
                              {t(FEATURE_TRANSLATION_KEY[feat])}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-5 py-4 border-t border-zinc-200/80 dark:border-white/10 flex items-center justify-between gap-2 bg-zinc-50/70 dark:bg-white/[0.02]">
                    <span className="font-mono text-[11px] text-zinc-500 truncate">
                      {partner.displayDomain}
                    </span>
                    <a
                      href={partner.publicCustomerUrl}
                      target="_blank"
                      rel={
                        partner.isSponsored
                          ? 'noopener noreferrer sponsored'
                          : 'noopener noreferrer'
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline shrink-0"
                    >
                      {t('visitWebsite')}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* PHASE 7 — ILLUSTRATIVE ARCHITECTURE EXAMPLES (Clearly Labeled, Never Claimed as Real Customers) */}
      {filteredTemplates.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((tpl) => (
            <article
              key={tpl.templateId}
              className="group rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] hover:border-red-500/40 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] bg-zinc-100 dark:bg-[#0c0d12] border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                  <Image
                    src={tpl.previewImage}
                    alt={t(tpl.titleKey)}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="absolute top-3 start-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-200">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    {t('illustrativeUseCaseBadge')}
                  </div>
                </div>

                <div className="p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <IntegrationBadge
                      type={tpl.integrationType}
                      label={badgeLabel(tpl.integrationType)}
                    />
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      <Lock className="w-3 h-3" />
                      {t('confidentialByDefaultShort')}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white leading-snug">
                    {t(tpl.titleKey)}
                  </h3>

                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {t(tpl.descKey)}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tpl.capabilities.map((feat) => (
                      <span
                        key={feat}
                        className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 font-mono text-[10px] text-zinc-700 dark:text-zinc-300"
                      >
                        {t(FEATURE_TRANSLATION_KEY[feat])}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-zinc-200/80 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.02]">
                <Link
                  href={tpl.ctaRoute}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                >
                  {t(tpl.ctaKey)}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TECHNOLOGY SHOWCASES FILTER VIEW */}
      {showOwnProjectsInGrid && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ownProjects.map((proj) => {
            const desc = proj.localizedDescriptions[locale] || proj.description;
            return (
              <article
                key={proj.slug}
                className="rounded-2xl border border-amber-500/30 bg-white dark:bg-[#111116] overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-zinc-100 dark:bg-[#0c0d12] border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                    <Image
                      src={proj.previewImage || '/screenshots/customer-dashboard.png'}
                      alt={`${proj.projectName} — ${t(OWN_BADGE_KEY[proj.badge])}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover object-top"
                    />
                    <div className="absolute top-3 start-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                      <Sparkles className="w-3 h-3" />
                      {t(OWN_BADGE_KEY[proj.badge])}
                    </div>
                  </div>
                  <div className="p-5 space-y-3">
                    <h4 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                      {proj.projectName}
                    </h4>
                    {proj.officialActiveUsers && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 font-mono text-[11px] font-bold text-zinc-900 dark:text-white">
                        <Users className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span>
                          {proj.officialActiveUsers.toLocaleString(locale)} {t('activeUsersLabel')}
                        </span>
                      </div>
                    )}
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-4 border-t border-zinc-200/80 dark:border-white/10 flex items-center justify-between gap-2 bg-zinc-50/70 dark:bg-white/[0.02]">
                  <span className="font-mono text-[11px] text-zinc-500">{proj.displayDomain}</span>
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
            );
          })}
        </div>
      )}
    </div>
  );
}
