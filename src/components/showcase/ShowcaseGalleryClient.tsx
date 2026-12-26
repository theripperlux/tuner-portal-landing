'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Gauge,
  Globe2,
  Layers,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  ANONYMIZED_COUNTRY_COUNTS,
  ANONYMIZED_SYSTEMS,
  ANONYMIZED_SYSTEM_STATS,
  type AnonymizedSystemCard,
  type AnonymizedSystemType,
} from '@/data/anonymizedSystems';
import { trackEvent } from '@/lib/analytics';

type TypeFilter = 'ALL' | AnonymizedSystemType;

function TypeBadge({ type, isDe }: { type: AnonymizedSystemType; isDe: boolean }) {
  if (type === 'API_ONLY') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
        <Cpu className="w-3 h-3" />
        {isDe ? 'API-Automatisierung' : 'API Automation'}
      </span>
    );
  }
  if (type === 'DYNO_CONFIGURATOR') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
        <Gauge className="w-3 h-3" />
        {isDe ? 'Dyno Konfigurator API' : 'Dyno Configurator API'}
      </span>
    );
  }
  if (type === 'HYBRID') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
        <Layers className="w-3 h-3" />
        {isDe ? 'Hybride Integration' : 'Hybrid Integration'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
      <Building2 className="w-3 h-3" />
      {isDe ? 'Full White Label Portal' : 'Full White Label Portal'}
    </span>
  );
}

function getSystemTitle(item: AnonymizedSystemCard, isDe: boolean): string {
  switch (item.systemType) {
    case 'API_ONLY':
      return isDe ? `API-System #${item.code}` : `API System #${item.code}`;
    case 'DYNO_CONFIGURATOR':
      return isDe ? `Konfigurator #${item.code}` : `Configurator #${item.code}`;
    case 'HYBRID':
      return isDe ? `Hybrid-System #${item.code}` : `Hybrid System #${item.code}`;
    default:
      return isDe ? `Tuning-Portal #${item.code}` : `Tuning Portal #${item.code}`;
  }
}

export function ShowcaseGalleryClient() {
  const locale = useLocale();
  const isDe = locale === 'de';

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [showAllCards, setShowAllCards] = useState(false);

  useEffect(() => {
    trackEvent('showcase_viewed', { locale, location: 'powered_by_tunerportal' });
  }, [locale]);

  const visibleCountries = useMemo(
    () => (showAllCountries ? ANONYMIZED_COUNTRY_COUNTS : ANONYMIZED_COUNTRY_COUNTS.slice(0, 12)),
    [showAllCountries]
  );

  const filtered = useMemo(() => {
    return ANONYMIZED_SYSTEMS.filter((item) => {
      if (typeFilter !== 'ALL' && item.systemType !== typeFilter) return false;
      if (countryFilter !== 'ALL' && item.countryCode !== countryFilter) return false;
      return true;
    });
  }, [typeFilter, countryFilter]);

  const displayedCards = showAllCards ? filtered : filtered.slice(0, 12);

  return (
    <div className="space-y-8">
      {/* Anti-Poaching Privacy Protection Notice */}
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] p-4 sm:p-5 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <p className="font-semibold text-zinc-950 dark:text-white mb-0.5">
            {isDe
              ? '100 % Anonymisiert — Schutz vor Kundenabwerbung (NDA & Datenschutz)'
              : '100% Anonymized — Strict Customer & Dealer Network Protection'}
          </p>
          <p>
            {isDe
              ? 'Zum Schutz unserer 71 aktiven Betreiber und ihrer Händlernetzwerke vor Abwerbung veröffentlichen wir weder Firmennamen noch Kundendomains oder Kontaktdaten. Alle laufenden Systeme werden ausschließlich anonymisiert nach Land, Integrationsmodell und aktiver Nutzergröße dargestellt.'
              : 'To protect all 71 active operators and their dealer networks from competitor poaching, we never publish customer company names, portal domains, or contact details. Active deployments are displayed strictly anonymized by country, integration model, and active account scale.'}
          </p>
        </div>
      </div>

      {/* Country Filter Pills (Exact 71 Systems Distribution: DE 7, FR 5, GB 5, IT 5, US 5, NL 4, PL 4, ES 4, AT 3, CH 3, BE 2, LU 2...) */}
      <div className="p-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-red-600 dark:text-red-400" />
            {isDe
              ? `71 Systeme online nach Land (${ANONYMIZED_SYSTEM_STATS.countriesRepresented} Länder)`
              : `71 Systems Online by Country (${ANONYMIZED_SYSTEM_STATS.countriesRepresented} Countries)`}
          </h3>
          <div className="flex items-center gap-3">
            {countryFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setCountryFilter('ALL')}
                className="text-xs font-mono text-red-600 dark:text-red-400 hover:underline"
              >
                {isDe ? 'Alle Länder anzeigen' : 'Show all countries'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAllCountries((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              {showAllCountries ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  {isDe ? 'Weniger Länder' : 'Fewer countries'}
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  {isDe
                    ? `+${ANONYMIZED_COUNTRY_COUNTS.length - 12} weitere Länder`
                    : `+${ANONYMIZED_COUNTRY_COUNTS.length - 12} more countries`}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setCountryFilter('ALL');
              trackEvent('showcase_filter_used', { locale, country: 'ALL' });
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold transition-all ${
              countryFilter === 'ALL'
                ? 'bg-red-600 border-red-600 text-white'
                : 'bg-zinc-50 dark:bg-white/[0.04] border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-red-500/40'
            }`}
          >
            {isDe ? `Alle (${ANONYMIZED_SYSTEM_STATS.totalOnline})` : `All (${ANONYMIZED_SYSTEM_STATS.totalOnline})`}
          </button>

          {visibleCountries.map((c) => {
            const active = countryFilter === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => {
                  const next = active ? 'ALL' : c.code;
                  setCountryFilter(next);
                  setShowAllCards(false);
                  trackEvent('showcase_filter_used', { locale, country: next });
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition-all ${
                  active
                    ? 'bg-red-600 border-red-600 text-white shadow-sm'
                    : 'bg-zinc-50 dark:bg-white/[0.04] border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-200 hover:border-red-500/40'
                }`}
              >
                <img
                  src={`/flags/${c.code.toLowerCase()}.svg`}
                  alt={isDe ? c.de : c.en}
                  width={16}
                  height={11}
                  loading="lazy"
                  className="w-4 h-[11px] rounded-[2px] object-cover border border-black/10 dark:border-white/15 shrink-0"
                />
                <span className="font-medium">{isDe ? c.de : c.en}</span>
                <span className={`font-mono text-[11px] font-bold ${active ? 'text-white' : 'text-red-600 dark:text-red-400'}`}>
                  {c.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Integration Model Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by system type">
          {(
            [
              ['ALL', isDe ? `Alle Systeme (${ANONYMIZED_SYSTEM_STATS.totalOnline})` : `All Systems (${ANONYMIZED_SYSTEM_STATS.totalOnline})`],
              ['FULL_WHITE_LABEL', isDe ? `Full Portal (${ANONYMIZED_SYSTEM_STATS.fullWhiteLabel})` : `Full Portal (${ANONYMIZED_SYSTEM_STATS.fullWhiteLabel})`],
              ['API_ONLY', isDe ? `API Automation (${ANONYMIZED_SYSTEM_STATS.apiOnly})` : `API Automation (${ANONYMIZED_SYSTEM_STATS.apiOnly})`],
              ['DYNO_CONFIGURATOR', isDe ? `Dyno Konfigurator (${ANONYMIZED_SYSTEM_STATS.dynoConfigurator})` : `Dyno Configurator (${ANONYMIZED_SYSTEM_STATS.dynoConfigurator})`],
              ['HYBRID', isDe ? `Hybrid (${ANONYMIZED_SYSTEM_STATS.hybrid})` : `Hybrid (${ANONYMIZED_SYSTEM_STATS.hybrid})`],
            ] as [TypeFilter, string][]
          ).map(([key, label]) => {
            const active = typeFilter === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTypeFilter(key);
                  setShowAllCards(false);
                  trackEvent('showcase_filter_used', { locale, category: key });
                }}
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

        <span className="font-mono text-xs text-zinc-500">
          {isDe
            ? `${filtered.length} von 71 Systemen angezeigt`
            : `Showing ${displayedCards.length} of ${filtered.length} matching systems`}
        </span>
      </div>

      {/* Anonymized Systems Grid (Zero Customer Names / Zero Domains) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {displayedCards.map((item) => (
          <article
            key={item.code}
            className="group rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] hover:border-red-500/40 p-5 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between gap-4"
          >
            {/* Top Row: Flag + Country + Live Online Status */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={`/flags/${item.countryCode.toLowerCase()}.svg`}
                  alt={isDe ? item.countryDe : item.countryEn}
                  width={26}
                  height={18}
                  loading="lazy"
                  className="w-[26px] h-[18px] rounded-[3px] object-cover border border-zinc-200 dark:border-white/15 shrink-0 shadow-xs"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-zinc-950 dark:text-white truncate">
                    {isDe ? item.countryDe : item.countryEn}
                  </p>
                  <p className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
                    {getSystemTitle(item, isDe)}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
                ONLINE
              </span>
            </div>

            {/* Integration Type Badge */}
            <div>
              <TypeBadge type={item.systemType} isDe={isDe} />
            </div>

            {/* Registered Portal Users Metric */}
            <div className="rounded-xl bg-zinc-50 dark:bg-black/40 border border-zinc-200/80 dark:border-white/10 px-3.5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <Users className="w-4 h-4 text-red-500 shrink-0" />
                <span>{isDe ? 'Registrierte Nutzer' : 'Registered Users'}</span>
              </div>
              <span className="font-mono text-base font-bold text-zinc-950 dark:text-white">
                {item.registeredUsers.toLocaleString(isDe ? 'de-DE' : 'en-US')}
              </span>
            </div>

            {/* Active Modules */}
            <div className="flex flex-wrap gap-1.5">
              {item.modules.map((mod) => (
                <span
                  key={mod}
                  className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 font-mono text-[10px] text-zinc-700 dark:text-zinc-300"
                >
                  {mod}
                </span>
              ))}
            </div>

            {/* Privacy Footer */}
            <div className="pt-3 border-t border-zinc-200/80 dark:border-white/10 flex items-center justify-between text-[11px] text-zinc-500">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px]">
                <Lock className="w-3 h-3 text-zinc-400" />
                {isDe ? 'Name & Domain geschützt' : 'Name & domain protected'}
              </span>
              <span className="font-mono text-[10px] font-bold text-zinc-400">
                {item.countryCode}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Expand / Collapse All 71 Systems */}
      {filtered.length > 12 && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setShowAllCards((v) => !v)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-zinc-300 dark:border-white/15 bg-white dark:bg-[#111116] hover:border-red-500/50 text-xs font-mono font-bold uppercase tracking-wider text-zinc-900 dark:text-white transition-all"
          >
            {showAllCards ? (
              <>
                <ChevronUp className="w-4 h-4" />
                {isDe ? 'Kompakte Ansicht (12 anzeigen)' : 'Compact view (show 12)'}
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                {isDe
                  ? `Alle ${filtered.length} anonymisierten Systeme anzeigen`
                  : `Show all ${filtered.length} anonymized systems`}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
