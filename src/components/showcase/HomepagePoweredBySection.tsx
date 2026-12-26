import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ArrowRight, Building2, Cpu, Gauge, Layers, Lock, Users } from 'lucide-react';
import {
  ANONYMIZED_SYSTEMS,
  ANONYMIZED_SYSTEM_STATS,
  type AnonymizedSystemType,
} from '@/data/anonymizedSystems';

function typeLabel(type: AnonymizedSystemType, isDe: boolean) {
  switch (type) {
    case 'API_ONLY':
      return isDe ? 'API-Automatisierung' : 'API Automation';
    case 'DYNO_CONFIGURATOR':
      return isDe ? 'Dyno Konfigurator API' : 'Dyno Configurator API';
    case 'HYBRID':
      return isDe ? 'Hybride Integration' : 'Hybrid Integration';
    default:
      return 'Full White Label Portal';
  }
}

/**
 * Homepage Anonymized Showcase Section:
 * Displays 8 anonymized live systems across key countries (DE, LU, AT, FR, BE, GB, IT, US)
 * covering Full White Label Portals, API Automation, Dyno Configurator, and Hybrid —
 * with ZERO customer names and ZERO customer portal URLs to prevent customer poaching.
 */
export async function HomepagePoweredBySection() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const featured = ANONYMIZED_SYSTEMS.filter((s) => s.featured).slice(0, 8);

  return (
    <section className="py-20 lg:py-28 bg-white dark:bg-[#07070a] text-zinc-950 dark:text-white border-b border-zinc-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 border border-red-600/25 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
                {isDe
                  ? `${ANONYMIZED_SYSTEM_STATS.totalOnline} Systeme Online · ${ANONYMIZED_SYSTEM_STATS.countriesRepresented} Länder`
                  : `${ANONYMIZED_SYSTEM_STATS.totalOnline} Systems Online · ${ANONYMIZED_SYSTEM_STATS.countriesRepresented} Countries`}
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08]">
              {isDe
                ? '71 aktive Systeme — 100 % Kundenschutz.'
                : '71 Active Systems — 100% Client Privacy.'}
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {isDe
                ? 'Ob Full White Label Portal, API-Automatisierung oder Dyno-Konfigurator: Um unsere Partner vor Abwerbung zu schützen, bleiben alle Firmennamen und Kundendomains anonym.'
                : 'Whether Full White Label Portal, API Automation, or Dyno Configurator: to protect our operators from competitor poaching, all business names and customer domains remain strictly anonymous.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/powered-by-tunerportal"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-sm font-semibold text-zinc-950 dark:text-white transition-colors"
            >
              {isDe
                ? `Alle ${ANONYMIZED_SYSTEM_STATS.totalOnline} Systeme ansehen`
                : `Explore All ${ANONYMIZED_SYSTEM_STATS.totalOnline} Systems`}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
            >
              {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((item) => (
            <div
              key={item.code}
              className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] hover:border-red-500/40 p-5 transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={`/flags/${item.countryCode.toLowerCase()}.svg`}
                    alt={isDe ? item.countryDe : item.countryEn}
                    width={24}
                    height={16}
                    loading="lazy"
                    className="w-6 h-4 rounded-[2px] object-cover border border-zinc-200 dark:border-white/15 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-zinc-950 dark:text-white truncate">
                      {isDe ? item.countryDe : item.countryEn}
                    </p>
                    <p className="font-mono text-[10px] text-zinc-500">
                      #{item.code}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  ONLINE
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white dark:bg-black/40 border border-zinc-200/80 dark:border-white/10 px-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <Users className="w-3.5 h-3.5 text-red-500" />
                  {isDe ? 'Nutzer' : 'Users'}
                </span>
                <span className="font-mono text-sm font-bold text-zinc-950 dark:text-white">
                  {item.registeredUsers.toLocaleString(isDe ? 'de-DE' : 'en-US')}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-200/80 dark:border-white/10 text-[10px] font-mono">
                <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                  {item.systemType === 'API_ONLY' ? (
                    <Cpu className="w-3 h-3 text-sky-500" />
                  ) : item.systemType === 'DYNO_CONFIGURATOR' ? (
                    <Gauge className="w-3 h-3 text-amber-500" />
                  ) : item.systemType === 'HYBRID' ? (
                    <Layers className="w-3 h-3 text-purple-500" />
                  ) : (
                    <Building2 className="w-3 h-3 text-emerald-500" />
                  )}
                  {typeLabel(item.systemType, isDe)}
                </span>
                <Lock className="w-3 h-3 text-zinc-400 shrink-0" aria-label="Protected" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
