'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { ArrowRight, Globe2, Lock, ShieldCheck } from 'lucide-react';
import { WORLD_COUNTRY_SHAPES, WORLD_VIEWBOX } from '@/data/worldMapData';

interface BroadRegionNode {
  id: string;
  labelKey:
    | 'regionWesternEurope'
    | 'regionCentralEurope'
    | 'regionNorthernEurope'
    | 'regionSouthernEurope'
    | 'regionNorthAmerica'
    | 'regionAsiaPacific';
  isoCodes: readonly string[];
  /** Generic regional hub coordinates on the 1000x500 world map (NEVER customer cities). */
  hubX: number;
  hubY: number;
}

const BROAD_REGION_NODES: readonly BroadRegionNode[] = [
  {
    id: 'western-europe',
    labelKey: 'regionWesternEurope',
    isoCodes: ['FR', 'GB', 'IE', 'BE', 'NL', 'LU'],
    hubX: 486,
    hubY: 145,
  },
  {
    id: 'central-europe',
    labelKey: 'regionCentralEurope',
    isoCodes: ['DE', 'AT', 'CH', 'PL', 'CZ', 'SK', 'HU'],
    hubX: 525,
    hubY: 138,
  },
  {
    id: 'northern-europe',
    labelKey: 'regionNorthernEurope',
    isoCodes: ['SE', 'NO', 'DK', 'FI'],
    hubX: 528,
    hubY: 96,
  },
  {
    id: 'southern-europe',
    labelKey: 'regionSouthernEurope',
    isoCodes: ['IT', 'ES', 'PT', 'GR', 'RO', 'BG'],
    hubX: 514,
    hubY: 174,
  },
  {
    id: 'north-america',
    labelKey: 'regionNorthAmerica',
    isoCodes: ['US', 'CA', 'MX'],
    hubX: 215,
    hubY: 162,
  },
  {
    id: 'asia-pacific',
    labelKey: 'regionAsiaPacific',
    isoCodes: ['AU', 'NZ', 'JP', 'SG', 'AE'],
    hubX: 830,
    hubY: 365,
  },
];

const ALL_REGIONAL_ISOS = new Set(BROAD_REGION_NODES.flatMap((r) => r.isoCodes));

/**
 * PHASE 12 — Privacy-Safe Global Presence Visualization.
 *
 * - Displays broad geographic regions and a global technology network ONLY.
 * - Never exposes exact customer addresses, customer cities, interactive customer pins,
 *   unverified country counts, or sub-threshold country statistics.
 */
export function GlobalNetworkMap() {
  const t = useTranslations('Showcase');
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);

  const activeRegion =
    BROAD_REGION_NODES.find((r) => r.id === activeRegionId) || null;
  const activeIsoSet = activeRegion ? new Set(activeRegion.isoCodes) : null;

  return (
    <section
      id="global-network"
      className="relative bg-white dark:bg-[#050507] text-zinc-950 dark:text-white py-20 lg:py-28 border-b border-zinc-200 dark:border-white/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[420px] rounded-full bg-red-600/[0.08] blur-[150px]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-14">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/25 mb-5">
            <Globe2 className="w-3.5 h-3.5 text-red-500" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
              {t('globalPresenceEyebrow')}
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.08]">
            {t('globalPresenceTitle')}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {t('globalPresenceBody')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT: Privacy-Safe Broad Regional Vector Map */}
          <div className="lg:col-span-8">
            <div className="relative rounded-2xl bg-white dark:bg-[#09090d] border border-zinc-200 dark:border-white/[0.08] p-3 sm:p-5 overflow-hidden shadow-2xl shadow-black/10 dark:shadow-black/60">
              <svg
                viewBox={WORLD_VIEWBOX}
                className="w-full h-auto block select-none"
                role="img"
                aria-label={t('globalMapAriaLabel')}
              >
                <defs>
                  <radialGradient id="tp-region-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.48" />
                    <stop offset="60%" stopColor="#ef4444" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Country Silhouettes shaded strictly by Broad Region */}
                <g>
                  {WORLD_COUNTRY_SHAPES.map((country, index) => {
                    const inSelected = activeIsoSet ? activeIsoSet.has(country.iso) : false;
                    const inNetwork = ALL_REGIONAL_ISOS.has(country.iso);
                    const cls = inSelected
                      ? 'fill-red-200 stroke-red-500 dark:fill-[#5b161f] dark:stroke-red-500/60 transition-colors duration-200'
                      : inNetwork
                        ? 'fill-zinc-300 stroke-white dark:fill-[#252732] dark:stroke-[#0b0c10] transition-colors duration-200'
                        : 'fill-zinc-200 stroke-white dark:fill-[#181920] dark:stroke-[#0b0c10]';
                    return (
                      <path
                        key={`${country.iso}-${index}`}
                        d={country.d}
                        strokeWidth={inSelected ? 0.9 : 0.55}
                        className={cls}
                      />
                    );
                  })}
                </g>

                {/* Subtle Global Technology Network Connections Between Broad Regions */}
                <g
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="0.9"
                  strokeDasharray="4 4"
                  opacity="0.35"
                >
                  <path d="M 215 162 Q 350 95 486 145" />
                  <path d="M 486 145 Q 508 118 528 96" />
                  <path d="M 525 138 Q 680 215 830 365" />
                  <path d="M 514 174 Q 520 156 525 138" />
                </g>

                {/* Generic Broad Region Nodes (Zero Individual Customer Coordinates) */}
                <g>
                  {BROAD_REGION_NODES.map((node) => {
                    const isFocused = !activeRegionId || activeRegionId === node.id;
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.hubX}, ${node.hubY})`}
                        className="cursor-pointer"
                        style={{ opacity: isFocused ? 1 : 0.3, transition: 'opacity 200ms ease' }}
                        onMouseEnter={() => setActiveRegionId(node.id)}
                        onMouseLeave={() => setActiveRegionId(null)}
                        onClick={() =>
                          setActiveRegionId((prev) => (prev === node.id ? null : node.id))
                        }
                      >
                        <circle r={activeRegionId === node.id ? 24 : 16} fill="url(#tp-region-glow)" />
                        <circle
                          r={activeRegionId === node.id ? 6 : 4.5}
                          fill="#e11d48"
                          stroke="#fecdd3"
                          strokeWidth="1"
                        />
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Privacy Disclosure Pill */}
              <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-4 sm:start-4 flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/90 dark:bg-black/85 backdrop-blur-md border border-zinc-200 dark:border-white/15 text-xs shadow-lg">
                <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-zinc-700 dark:text-zinc-300">
                  {activeRegion
                    ? `${t(activeRegion.labelKey)} — ${t('globalMapPrivacyNote')}`
                    : t('globalMapPrivacyNote')}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Broad Regional Capabilities Panel (Zero Exact Country Counts) */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-white dark:bg-[#0e0f14] border border-zinc-200 dark:border-white/10 p-6 shadow-xl space-y-5">
              <div className="pb-4 border-b border-zinc-200 dark:border-white/10">
                <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white tracking-tight">
                  {t('globalRegionsPanelTitle')}
                </h3>
                <p className="text-xs text-zinc-500 mt-1">{t('globalRegionsPanelSubtitle')}</p>
              </div>

              <div className="space-y-1.5">
                {BROAD_REGION_NODES.map((region) => {
                  const isHighlighted = activeRegionId === region.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onMouseEnter={() => setActiveRegionId(region.id)}
                      onMouseLeave={() => setActiveRegionId(null)}
                      onClick={() =>
                        setActiveRegionId((prev) => (prev === region.id ? null : region.id))
                      }
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm transition-all border ${
                        isHighlighted
                          ? 'bg-red-500/10 border-red-500/35 text-zinc-950 dark:text-white'
                          : 'border-transparent hover:bg-zinc-50 dark:hover:bg-white/[0.04] text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                        <span className="font-medium">{t(region.labelKey)}</span>
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-zinc-200 dark:border-white/10 space-y-2.5">
                <Link
                  href="/powered-by-tunerportal"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-zinc-900 dark:text-white text-xs font-semibold transition-colors"
                >
                  {t('homeCtaSolutions')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/register"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-all shadow-lg shadow-red-600/20"
                >
                  {t('ctaCreateFreePortal')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
