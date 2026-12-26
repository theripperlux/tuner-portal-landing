'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { ArrowRight, ChevronDown, ChevronUp, Globe2, MapPin, ZoomIn, ZoomOut } from 'lucide-react';
import {
  EUROPE_VIEWBOX,
  PORTAL_COUNTRY_STATS,
  PORTAL_MAP_PINS,
  TOTAL_ACTIVE_COUNTRIES,
  TOTAL_ONLINE_PORTALS,
  WORLD_COUNTRY_SHAPES,
  WORLD_VIEWBOX,
  type PortalMapPin,
} from '@/data/worldMapData';

const ACTIVE_ISO_SET = new Set(PORTAL_COUNTRY_STATS.map((c) => c.iso));
const COUNT_BY_ISO = new Map(PORTAL_COUNTRY_STATS.map((c) => [c.iso, c.count]));
const EUROPEAN_ISOS = new Set([
  'DE', 'FR', 'GB', 'IT', 'NL', 'PL', 'ES', 'AT', 'CH', 'BE', 'LU', 'SE', 'PT', 'RO', 'CZ', 'NO', 'DK', 'HU', 'TR',
]);

/** Country colours for light and dark mode (CSS fill beats the SVG attribute). */
function countryClass(isHighlighted: boolean, hasPortals: boolean): string {
  if (isHighlighted) {
    return 'cursor-pointer fill-red-200 stroke-red-500 dark:fill-[#5b161f]';
  }
  const stroke = 'stroke-white dark:stroke-[#0b0c10] transition-colors duration-200';
  if (hasPortals) {
    return `cursor-pointer fill-zinc-300 hover:fill-red-100 dark:fill-[#272933] dark:hover:fill-[#3b1c24] ${stroke}`;
  }
  return `fill-zinc-200 dark:fill-[#1a1b22] ${stroke}`;
}

export function GlobalNetworkMap() {
  const locale = useLocale();
  const isDe = locale === 'de';

  const [view, setView] = useState<'world' | 'europe'>('world');
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const [hoveredPin, setHoveredPin] = useState<PortalMapPin | null>(null);
  const [showAllCountries, setShowAllCountries] = useState(false);

  const activeIso = hoveredIso || selectedIso;
  const isEurope = view === 'europe';

  // Top 12 includes DE (7), FR (5), GB (5), IT (5), US (5), NL (4), PL (4), ES (4), AT (3), CH (3), BE (2), LU (2)
  const visibleRegions = useMemo(
    () => (showAllCountries ? PORTAL_COUNTRY_STATS : PORTAL_COUNTRY_STATS.slice(0, 12)),
    [showAllCountries]
  );
  const hiddenCountryCount = PORTAL_COUNTRY_STATS.length - 12;

  const pinRadius = isEurope ? 1.55 : 4.2;
  const pinHaloRadius = isEurope ? 3.8 : 9.2;
  const strokeWidth = isEurope ? 0.22 : 0.55;

  const activeRegionStat = activeIso
    ? PORTAL_COUNTRY_STATS.find((r) => r.iso === activeIso) || null
    : null;

  const handleSelectCountry = (iso: string) => {
    if (selectedIso === iso) {
      setSelectedIso(null);
      return;
    }
    setSelectedIso(iso);
    if (EUROPEAN_ISOS.has(iso)) {
      setView('europe');
    } else {
      setView('world');
    }
  };

  return (
    <section
      id="global-network"
      className="relative bg-white dark:bg-[#050507] text-zinc-950 dark:text-white py-20 lg:py-28 border-b border-zinc-200 dark:border-white/10 overflow-hidden"
    >
      {/* Subtle crimson ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[420px] rounded-full bg-red-600/[0.08] blur-[150px]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Centered Header matching sleek dark executive style */}
        <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-14">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/25 mb-5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
              {isDe
                ? `${TOTAL_ONLINE_PORTALS} Portale Online · ${TOTAL_ACTIVE_COUNTRIES} Länder`
                : `${TOTAL_ONLINE_PORTALS} Portals Online · ${TOTAL_ACTIVE_COUNTRIES} Countries`}
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.08]">
            {isDe ? 'Globales Portal-Netzwerk' : 'Global Portal Network'}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {isDe
              ? `${TOTAL_ONLINE_PORTALS} aktive White-Label-Tuningportale laufen weltweit über unsere Infrastruktur – von Deutschland, Österreich, Frankreich, Belgien und Luxemburg bis in die USA, VAE und Australien.`
              : `${TOTAL_ONLINE_PORTALS} active white-label ECU file service portals run worldwide on our infrastructure — trusted by tuning professionals and workshops across ${TOTAL_ACTIVE_COUNTRIES} countries.`}
          </p>
        </div>

        {/* Main Split Layout: Map Left (8 cols) + Top Regions Card Right (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT: Interactive Vector World Map */}
          <div className="lg:col-span-8 relative">
            {/* Map Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setView('world');
                    setSelectedIso(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    !isEurope
                      ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <Globe2 className="w-3.5 h-3.5" />
                  {isDe ? 'Weltkarte (71)' : 'World View (71)'}
                </button>
                <button
                  type="button"
                  onClick={() => setView('europe')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isEurope
                      ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  {isDe ? 'Europa-Zoom (DE/FR/AT/BE/LU)' : 'Europe Focus (DE/FR/AT/BE/LU)'}
                </button>
              </div>

              {selectedIso && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIso(null);
                    setView('world');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-white/[0.05] hover:bg-zinc-100 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/10 transition-colors"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                  {isDe ? 'Filter zurücksetzen' : 'Reset filter'}
                </button>
              )}
            </div>

            {/* SVG Map Frame */}
            <div className="relative rounded-2xl bg-white dark:bg-[#09090d] border border-zinc-200 dark:border-white/[0.08] p-2 sm:p-4 overflow-hidden shadow-2xl shadow-black/10 dark:shadow-black/60">
              <svg
                viewBox={isEurope ? EUROPE_VIEWBOX : WORLD_VIEWBOX}
                className="w-full h-auto block select-none transition-all duration-500"
                role="img"
                aria-label={
                  isDe
                    ? 'Weltkarte mit 71 aktiven TunerPortal White-Label-Portalen'
                    : 'World map showing 71 active TunerPortal white-label portals'
                }
              >
                <defs>
                  <radialGradient id="tp-pin-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#ef4444" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Country Silhouettes */}
                <g>
                  {WORLD_COUNTRY_SHAPES.map((country, index) => {
                    const hasPortals = ACTIVE_ISO_SET.has(country.iso);
                    const isHighlighted = activeIso === country.iso;
                    return (
                      <path
                        key={`${country.iso}-${index}`}
                        d={country.d}
                        strokeWidth={isHighlighted ? strokeWidth * 1.8 : strokeWidth}
                        className={countryClass(isHighlighted, hasPortals)}
                        onMouseEnter={() => {
                          if (hasPortals) setHoveredIso(country.iso);
                        }}
                        onMouseLeave={() => setHoveredIso(null)}
                        onClick={() => {
                          if (hasPortals) handleSelectCountry(country.iso);
                        }}
                      />
                    );
                  })}
                </g>

                {/* 71 Active Portal Pins */}
                <g>
                  {PORTAL_MAP_PINS.map((pin) => {
                    const isMatch = !activeIso || activeIso === pin.iso;
                    const isPinHovered = hoveredPin?.id === pin.id;
                    return (
                      <g
                        key={pin.id}
                        transform={`translate(${pin.x}, ${pin.y})`}
                        className="cursor-pointer"
                        style={{
                          opacity: isMatch ? 1 : 0.22,
                          transition: 'opacity 200ms ease',
                        }}
                        onMouseEnter={() => {
                          setHoveredPin(pin);
                          setHoveredIso(pin.iso);
                        }}
                        onMouseLeave={() => {
                          setHoveredPin(null);
                          setHoveredIso(null);
                        }}
                        onClick={() => handleSelectCountry(pin.iso)}
                      >
                        {/* Soft red ambient glow */}
                        <circle
                          r={isPinHovered ? pinHaloRadius * 1.45 : pinHaloRadius}
                          fill="url(#tp-pin-glow)"
                        />
                        {/* Animated radar ring on selected/all pins */}
                        <circle
                          r={pinRadius}
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth={isEurope ? 0.35 : 0.85}
                          opacity="0.7"
                        >
                          <animate
                            attributeName="r"
                            from={pinRadius}
                            to={pinHaloRadius * 1.15}
                            dur="3.2s"
                            begin={`${pin.pulseDelay}s`}
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            from="0.75"
                            to="0"
                            dur="3.2s"
                            begin={`${pin.pulseDelay}s`}
                            repeatCount="indefinite"
                          />
                        </circle>
                        {/* Crisp core crimson dot */}
                        <circle
                          r={isPinHovered ? pinRadius * 1.35 : pinRadius}
                          fill={isPinHovered ? '#ff4d5a' : '#e11d48'}
                          stroke="#fecdd3"
                          strokeWidth={isEurope ? 0.2 : 0.45}
                        />
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Live Floating Pin / Country Telemetry Pill */}
              <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-4 sm:start-4 flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-black/85 backdrop-blur-md border border-zinc-200 dark:border-white/15 text-xs shadow-xl">
                {hoveredPin ? (
                  <>
                    <img
                      src={`/flags/${hoveredPin.iso.toLowerCase()}.svg`}
                      alt={hoveredPin.countryEn}
                      className="w-5 h-3.5 rounded-[2px] object-cover border border-zinc-200 dark:border-white/15 shrink-0"
                    />
                    <div className="leading-tight">
                      <div className="font-semibold text-zinc-950 dark:text-white flex items-center gap-1.5">
                        <span>{hoveredPin.city}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-700 dark:text-zinc-300">
                          {isDe ? hoveredPin.countryDe : hoveredPin.countryEn}
                        </span>
                      </div>
                      <div className="font-mono text-[10px] text-red-600 dark:text-red-400 mt-0.5">
                        {COUNT_BY_ISO.get(hoveredPin.iso)}{' '}
                        {isDe ? 'aktive Portale in diesem Land' : 'active portals in this country'}
                      </div>
                    </div>
                  </>
                ) : activeRegionStat ? (
                  <>
                    <img
                      src={`/flags/${activeRegionStat.iso.toLowerCase()}.svg`}
                      alt={activeRegionStat.nameEn}
                      className="w-5 h-3.5 rounded-[2px] object-cover border border-zinc-200 dark:border-white/15 shrink-0"
                    />
                    <div className="leading-tight">
                      <div className="font-semibold text-zinc-950 dark:text-white">
                        {isDe ? activeRegionStat.nameDe : activeRegionStat.nameEn}
                      </div>
                      <div className="font-mono text-[10px] text-red-600 dark:text-red-400 mt-0.5">
                        {activeRegionStat.count}{' '}
                        {activeRegionStat.count === 1
                          ? isDe
                            ? 'aktives White-Label-Portal'
                            : 'active white-label portal'
                          : isDe
                          ? 'aktive White-Label-Portale'
                          : 'active white-label portals'}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                    <span className="text-zinc-700 dark:text-zinc-300">
                      {isDe
                        ? 'Punkt oder Land anklicken, um aktive Portale zu erkunden'
                        : 'Hover or click any pin or country to inspect active portals'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Sleek "Top Portal Regions" Card (mirroring screenshot) */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-white dark:bg-[#0e0f14] border border-zinc-200 dark:border-white/10 p-6 shadow-2xl shadow-black/50">
              <div className="flex items-start justify-between gap-3 pb-4 mb-3 border-b border-zinc-200 dark:border-white/10">
                <div>
                  <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white tracking-tight">
                    {isDe ? 'Top Portal-Regionen' : 'Top Portal Regions'}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {isDe ? 'Aktive Portale pro Land' : 'Active portals per country'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/25 font-mono text-xs font-bold text-red-400">
                  {TOTAL_ONLINE_PORTALS}
                </span>
              </div>

              <div className="space-y-1 max-h-[410px] overflow-y-auto pe-1">
                {visibleRegions.map((region) => {
                  const isHighlighted = activeIso === region.iso;
                  return (
                    <button
                      key={region.iso}
                      type="button"
                      onMouseEnter={() => setHoveredIso(region.iso)}
                      onMouseLeave={() => setHoveredIso(null)}
                      onClick={() => handleSelectCountry(region.iso)}
                      className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-sm transition-all ${
                        isHighlighted
                          ? 'bg-red-500/15 border border-red-500/30 text-white'
                          : 'border border-transparent hover:bg-zinc-50 dark:hover:bg-white/[0.04] text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={`/flags/${region.iso.toLowerCase()}.svg`}
                          alt={region.nameEn}
                          width={18}
                          height={12}
                          className="w-[18px] h-3 rounded-[2px] object-cover border border-zinc-200 dark:border-white/15 shrink-0"
                          loading="lazy"
                        />
                        <span className="font-mono text-[11px] font-bold text-zinc-600 dark:text-zinc-400 w-6 text-start shrink-0">
                          {region.iso}
                        </span>
                        <span className="truncate font-medium">
                          {isDe ? region.nameDe : region.nameEn}
                        </span>
                      </span>
                      <span className="font-mono text-sm font-bold text-red-600 dark:text-red-400 shrink-0">
                        {region.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Expand / Collapse Remaining Countries */}
              <div className="pt-4 mt-3 border-t border-zinc-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAllCountries((v) => !v)}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-white/[0.04] transition-colors"
                >
                  {showAllCountries ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      {isDe ? 'Weniger anzeigen' : 'Show less'}
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      {isDe
                        ? `+ ${hiddenCountryCount} weitere Länder`
                        : `+ ${hiddenCountryCount} other countries`}
                    </>
                  )}
                </button>

                <Link
                  href="/register"
                  className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-all shadow-lg shadow-red-600/20"
                >
                  {isDe ? 'Starte Portal #72 kostenlos' : 'Launch Portal #72 for Free'}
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
