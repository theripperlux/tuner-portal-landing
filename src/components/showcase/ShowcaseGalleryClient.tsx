'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  ArrowUpRight,
  Building2,
  Cpu,
  ExternalLink,
  Globe2,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  PublicIntegrationType,
  PublicShowcaseReference,
  VerifiedPublicFeature,
} from '@/lib/showcase/types';
import { trackEvent } from '@/lib/analytics';

type CategoryFilter = 'ALL' | 'FULL_WHITE_LABEL' | 'API_ONLY' | 'HYBRID';

interface Props {
  independent: PublicShowcaseReference[];
  internalShowcase: PublicShowcaseReference[];
  countries: { code: string; count: number }[];
}

const FEATURE_TRANSLATION_KEY: Record<VerifiedPublicFeature, string> = {
  winols_lua: 'feature_winols_lua',
  evc_integration: 'feature_evc_integration',
  automated_delivery: 'feature_automated_delivery',
  intelligent_file_matching: 'feature_intelligent_file_matching',
  api_integration: 'feature_api_integration',
  custom_branding: 'feature_custom_branding',
  reseller_management: 'feature_reseller_management',
  payment_integration: 'feature_payment_integration',
  dyno_configurator: 'feature_dyno_configurator',
};

function getLocalizedDescription(ref: PublicShowcaseReference, locale: string): string {
  return (
    ref.localizedDescriptions?.[locale]?.trim() ||
    ref.publicDescription.trim()
  );
}

function IntegrationBadge({
  type,
  t,
}: {
  type: PublicIntegrationType;
  t: ReturnType<typeof useTranslations<'Showcase'>>;
}) {
  if (type === 'API_ONLY') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
        <Cpu className="w-3 h-3" />
        {t('badgeApiOnly')}
      </span>
    );
  }
  if (type === 'HYBRID') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
        <Layers className="w-3 h-3" />
        {t('badgeHybrid')}
      </span>
    );
  }
  if (type === 'INTERNAL_PROJECT') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
        <Sparkles className="w-3 h-3" />
        {t('badgeInternal')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
      <Building2 className="w-3 h-3" />
      {t('badgeFullWhiteLabel')}
    </span>
  );
}

function ReferenceCard({
  item,
  locale,
  t,
}: {
  item: PublicShowcaseReference;
  locale: string;
  t: ReturnType<typeof useTranslations<'Showcase'>>;
}) {
  const description = getLocalizedDescription(item, locale);
  const relAttr = item.isSponsored
    ? 'noopener noreferrer sponsored'
    : 'noopener noreferrer';

  return (
    <article className="group flex flex-col rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] overflow-hidden shadow-sm hover:shadow-xl hover:border-red-500/40 dark:hover:border-red-500/40 transition-all duration-300 hover:-translate-y-0.5">
      {/* Approved Screenshot or Branded Placeholder (NEVER external iframe) */}
      <div className="relative aspect-[16/10] bg-zinc-950 overflow-hidden border-b border-zinc-200 dark:border-white/10">
        {item.previewImage ? (
          <img
            src={item.previewImage}
            alt={t('screenshotAlt', { company: item.companyName })}
            width={720}
            height={450}
            loading="lazy"
            className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 motion-reduce:transition-none motion-reduce:transform-none"
          />
        ) : (
          <div className="w-full h-full flex flex-col justify-between p-5 bg-gradient-to-br from-[#0f1016] via-[#14151e] to-[#0a0a0e]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="w-2 h-2 rounded-full bg-white/20" />
              </div>
              <span className="font-mono text-[10px] text-zinc-400 truncate max-w-[70%]">
                {item.displayDomain}
              </span>
            </div>
            <div className="my-auto text-center px-2">
              {item.companyLogo ? (
                <img
                  src={item.companyLogo}
                  alt={t('logoAlt', { company: item.companyName })}
                  loading="lazy"
                  className="max-h-12 max-w-[180px] mx-auto object-contain"
                />
              ) : (
                <p className="font-display text-xl font-bold text-white tracking-tight truncate">
                  {item.companyName}
                </p>
              )}
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 mt-2">
                Powered by TunerPortal
              </p>
            </div>
            <div className="h-1 w-16 mx-auto rounded-full bg-red-600/60" />
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex-1 flex flex-col p-5 gap-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {item.companyLogo && item.previewImage && (
                <img
                  src={item.companyLogo}
                  alt={t('logoAlt', { company: item.companyName })}
                  loading="lazy"
                  className="h-6 w-auto max-w-[80px] object-contain shrink-0"
                />
              )}
              <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white truncate">
                {item.companyName}
              </h3>
            </div>
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
              {item.displayDomain}
            </p>
          </div>
          {item.countryCode && (
            <img
              src={`/flags/${item.countryCode.toLowerCase()}.svg`}
              alt={item.countryCode}
              width={22}
              height={15}
              loading="lazy"
              className="w-[22px] h-[15px] rounded-[2px] object-cover border border-zinc-200 dark:border-white/15 shrink-0 mt-1"
            />
          )}
        </div>

        <div>
          <IntegrationBadge type={item.integrationType} t={t} />
        </div>

        {description && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
            {description}
          </p>
        )}

        {/* Verified Public Technology Badges ONLY */}
        {item.enabledPublicFeatures.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {item.enabledPublicFeatures.map((feat) => (
              <span
                key={feat}
                className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 font-mono text-[10px] text-zinc-700 dark:text-zinc-300"
              >
                {t(FEATURE_TRANSLATION_KEY[feat] as Parameters<typeof t>[0])}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto pt-3 border-t border-zinc-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
          <a
            href={item.publicCustomerUrl}
            target="_blank"
            rel={relAttr}
            onClick={() =>
              trackEvent('showcase_customer_clicked', {
                locale,
                integration_type: item.integrationType,
                country: item.countryCode || 'unspecified',
              })
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-950 dark:text-white hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            {item.integrationType === 'API_ONLY' ? t('visitWebsite') : t('visitPortal')}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {item.caseStudySlug && (
            <Link
              href={`/case-studies/${item.caseStudySlug}` as '/case-studies/ecufile'}
              onClick={() =>
                trackEvent('showcase_case_study_clicked', {
                  locale,
                  integration_type: item.integrationType,
                })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
            >
              {t('readCaseStudy')}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function ShowcaseGalleryClient({ independent, internalShowcase, countries }: Props) {
  const locale = useLocale();
  const t = useTranslations('Showcase');

  const [category, setCategory] = useState<CategoryFilter>('ALL');
  const [country, setCountry] = useState<string>('ALL');
  const [feature, setFeature] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  useEffect(() => {
    trackEvent('showcase_viewed', { locale, location: 'powered_by_tunerportal' });
  }, [locale]);

  const counts = useMemo(() => {
    return {
      ALL: independent.length,
      FULL_WHITE_LABEL: independent.filter((i) => i.integrationType === 'FULL_WHITE_LABEL').length,
      API_ONLY: independent.filter((i) => i.integrationType === 'API_ONLY').length,
      HYBRID: independent.filter((i) => i.integrationType === 'HYBRID').length,
    };
  }, [independent]);

  const availableFeatures = useMemo(() => {
    const set = new Set<VerifiedPublicFeature>();
    for (const item of independent) {
      for (const f of item.enabledPublicFeatures) set.add(f);
    }
    return Array.from(set);
  }, [independent]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return independent.filter((item) => {
      if (category !== 'ALL' && item.integrationType !== category) return false;
      if (country !== 'ALL' && item.countryCode !== country) return false;
      if (feature !== 'ALL' && !item.enabledPublicFeatures.includes(feature as VerifiedPublicFeature)) {
        return false;
      }
      if (q) {
        const hit =
          item.companyName.toLowerCase().includes(q) ||
          item.displayDomain.toLowerCase().includes(q) ||
          getLocalizedDescription(item, locale).toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [independent, category, country, feature, query, locale]);

  const selectCategory = (next: CategoryFilter) => {
    setCategory(next);
    trackEvent('showcase_filter_used', { locale, category: next });
  };

  return (
    <div className="space-y-16">
      {/* Independent Customer References Section */}
      <div>
        {/* Optional Verified Countries Strip (Phase 22 — only when verified country data exists) */}
        {countries.length > 0 && (
          <div className="mb-8 p-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                {t('aroundTheWorldTitle')}
              </h3>
              {country !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setCountry('ALL')}
                  className="text-xs font-mono text-red-600 dark:text-red-400 hover:underline"
                >
                  {t('clearCountryFilter')}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {countries.map((c) => {
                const active = country === c.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      const next = active ? 'ALL' : c.code;
                      setCountry(next);
                      trackEvent('showcase_filter_used', { locale, country: next });
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono transition-all ${
                      active
                        ? 'bg-red-600 border-red-600 text-white'
                        : 'bg-white dark:bg-[#111116] border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:border-red-500/40'
                    }`}
                  >
                    <img
                      src={`/flags/${c.code.toLowerCase()}.svg`}
                      alt={c.code}
                      width={16}
                      height={11}
                      loading="lazy"
                      className="w-4 h-[11px] rounded-[2px] object-cover"
                    />
                    <span className="font-bold">{c.code}</span>
                    <span className={active ? 'text-white/80' : 'text-zinc-500'}>({c.count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter Tabs + Search */}
        {independent.length > 0 && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('filterAriaLabel')}>
              {(
                [
                  ['ALL', t('filterAll', { count: counts.ALL })],
                  ['FULL_WHITE_LABEL', t('filterWhiteLabel', { count: counts.FULL_WHITE_LABEL })],
                  ['API_ONLY', t('filterApiOnly', { count: counts.API_ONLY })],
                  ['HYBRID', t('filterHybrid', { count: counts.HYBRID })],
                ] as [CategoryFilter, string][]
              ).map(([key, label]) => {
                const active = category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectCategory(key)}
                    className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider border transition-all ${
                      active
                        ? 'bg-red-600 border-red-600 text-white shadow-sm'
                        : 'bg-white dark:bg-[#111116] border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/25'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {availableFeatures.length > 0 && (
                <select
                  aria-label={t('filterByTechnology')}
                  value={feature}
                  onChange={(e) => {
                    setFeature(e.target.value);
                    trackEvent('showcase_filter_used', { locale, feature: e.target.value });
                  }}
                  className="rounded-xl bg-white dark:bg-[#111116] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200"
                >
                  <option value="ALL">{t('allTechnologies')}</option>
                  {availableFeatures.map((f) => (
                    <option key={f} value={f}>
                      {t(FEATURE_TRANSLATION_KEY[f] as Parameters<typeof t>[0])}
                    </option>
                  ))}
                </select>
              )}

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  aria-label={t('searchPlaceholder')}
                  className="w-full rounded-xl bg-white dark:bg-[#111116] border border-zinc-200 dark:border-white/10 ps-9 pe-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Gallery Grid OR Honest Verification-In-Progress Empty State */}
        {independent.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] p-8 sm:p-10 text-center max-w-3xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-2">
              {t('emptyPendingTitle')}
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
              {t('emptyPendingBody')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/case-studies/ecufile"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                {t('exploreReferenceCaseStudy')}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href="#get-featured"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-300 dark:border-white/15 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-red-500/50 transition-colors"
              >
                {t('optInCta')}
              </a>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] p-8 text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">{t('noFilterMatches')}</p>
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setCountry('ALL');
                setFeature('ALL');
                setQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
            >
              {t('resetFilters')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((item) => (
              <ReferenceCard key={item.slug} item={item} locale={locale} t={t} />
            ))}
          </div>
        )}
      </div>

      {/* Clearly Separated Internal Technology Showcase Section */}
      {internalShowcase.length > 0 && (
        <div className="pt-12 border-t border-zinc-200 dark:border-white/10">
          <div className="max-w-3xl mb-8">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-3">
              <Sparkles className="w-3 h-3" />
              {t('internalSectionLabel')}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
              {t('internalSectionTitle')}
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
              {t('internalSectionDesc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {internalShowcase.map((item) => (
              <ReferenceCard key={item.slug} item={item} locale={locale} t={t} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
