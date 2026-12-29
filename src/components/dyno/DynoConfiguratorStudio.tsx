'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  ArrowRight,
  Check,
  Code2,
  Copy,
  Gauge,
  Moon,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from 'lucide-react';

declare global {
  interface Window {
    DynoConfiguratorApp?: new (el: HTMLElement, cfg: Record<string, unknown>) => {
      updateConfig: (partial: Record<string, unknown>) => void;
    };
    DCFGChart?: unknown;
  }
}

const ACCENT_PRESETS = [
  { name: 'Racing Red', hex: '#dc2626' },
  { name: 'M-Sport Blue', hex: '#2563eb' },
  { name: 'AMG Emerald', hex: '#10b981' },
  { name: 'Motorsport Gold', hex: '#f59e0b' },
  { name: 'GT Cyan', hex: '#06b6d4' },
  { name: 'RS Violet', hex: '#7c3aed' },
  { name: 'Track Orange', hex: '#f97316' },
  { name: 'Carbon Silver', hex: '#d4d4d8' },
];

const CURRENCIES = ['€', '$', '£', 'CHF'] as const;

interface DynoStudioProps {
  /** Compact section mode when embedded on the homepage */
  embedded?: boolean;
}

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed loading ${src}`)), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.dataset.loaded = '0';
    script.onload = () => {
      script.dataset.loaded = '1';
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed loading ${src}`));
    document.body.appendChild(script);
  });
}

function ensureStylesheet(href: string) {
  if (!document.querySelector(`link[href="${href}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
}

export function DynoConfiguratorStudio({ embedded = false }: DynoStudioProps) {
  const locale = useLocale();
  const isDe = locale === 'de';
  const tDyno = useTranslations('HomeV2.dyno');

  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<{ updateConfig: (partial: Record<string, unknown>) => void } | null>(null);
  const [shouldBoot, setShouldBoot] = useState(!embedded);

  // Live customizable appearance & pricing state
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [accentColor, setAccentColor] = useState('#dc2626');
  const [brandName, setBrandName] = useState('YOUR TUNING BRAND');
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>('€');
  const [showPrices, setShowPrices] = useState(true);
  const [priceStandard, setPriceStandard] = useState(499);
  const [pricePerformance, setPricePerformance] = useState(649);
  const [pricePremium, setPricePremium] = useState(899);
  const [priceSupersport, setPriceSupersport] = useState(1199);
  const [addonPrice, setAddonPrice] = useState(99);

  // UI state
  const [showPricesPanel, setShowPricesPanel] = useState(true);
  const [showApiSnippet, setShowApiSnippet] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [loadError, setLoadError] = useState<string>('');

  // Defer loading external scripts/fonts/API token until near viewport when embedded on homepage
  useEffect(() => {
    if (!embedded || shouldBoot) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldBoot(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldBoot(true);
          obs.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [embedded, shouldBoot]);

  // Mount the live Dyno Configurator engine with signed HMAC-SHA256 session token
  useEffect(() => {
    if (!shouldBoot) return;
    let cancelled = false;

    async function boot() {
      try {
        ensureStylesheet(
          'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&display=swap'
        );
        ensureStylesheet('/dyno/dyno-configurator.css');

        const tokenRes = await fetch('/api/dyno/token', {
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!tokenRes.ok) {
          throw new Error('Could not initialize signed API session');
        }
        const tokenData = (await tokenRes.json()) as {
          token: string;
          exp: number;
        };
        if (cancelled) return;

        await loadScriptOnce('/dyno/dyno-chart.js');
        await loadScriptOnce('/dyno/dyno-configurator.js');
        if (cancelled || !mountRef.current || !window.DynoConfiguratorApp) return;

        // Clean any previous content on strict-mode remount
        mountRef.current.innerHTML = '';
        const app = new window.DynoConfiguratorApp(mountRef.current, {
          dataUrl: '/api/dyno/data?p=',
          iconsUrl: '/dyno/icons/',
          restUrl: '/api/dyno/',
          tpToken: tokenData.token,
          tpExp: tokenData.exp,
          brandName,
          brandSubtitle: isDe
            ? 'Chiptuning & Kennfeldoptimierung · Powered by TunerPortal API'
            : 'ECU Chiptuning & Dyno Calibration · Powered by TunerPortal API',
          theme,
          allowThemeToggle: true,
          accentColor,
          language: isDe ? 'de' : 'en',
          currency,
          showPrices,
          priceStandard,
          pricePerformance,
          pricePremium,
          priceSupersport,
          addonPrice,
          showQuickSearch: true,
          showReadMethods: true,
          showAddons: true,
          showDynoChart: true,
          showInquiryBtn: true,
          whatsappNumber: '352661293088',
          inquiryEmail: 'support@tunerportal.com',
          defaultUnit: 'hp',
        });

        appRef.current = app;
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load configurator');
        }
      }
    }

    boot();
    return () => {
      cancelled = true;
      appRef.current = null;
    };
    // Mount once per locale once visible; live updates flow through updateConfig() below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDe, shouldBoot]);

  // Push live color, theme, brand, currency & pricing updates directly into the running configurator
  useEffect(() => {
    if (!appRef.current) return;
    appRef.current.updateConfig({
      theme,
      accentColor,
      brandName: brandName.trim() || 'YOUR TUNING BRAND',
      currency,
      showPrices,
      priceStandard: Math.max(0, Number(priceStandard) || 0),
      pricePerformance: Math.max(0, Number(pricePerformance) || 0),
      pricePremium: Math.max(0, Number(pricePremium) || 0),
      priceSupersport: Math.max(0, Number(priceSupersport) || 0),
      addonPrice: Math.max(0, Number(addonPrice) || 0),
    });
  }, [
    theme,
    accentColor,
    brandName,
    currency,
    showPrices,
    priceStandard,
    pricePerformance,
    pricePremium,
    priceSupersport,
    addonPrice,
  ]);

  const resetDefaults = () => {
    setTheme('dark');
    setAccentColor('#dc2626');
    setBrandName('YOUR TUNING BRAND');
    setCurrency('€');
    setShowPrices(true);
    setPriceStandard(499);
    setPricePerformance(649);
    setPricePremium(899);
    setPriceSupersport(1199);
    setAddonPrice(99);
  };

  const apiEmbedCode = `<!-- Free TunerPortal Dyno Configurator (API Key included free in your portal) -->
<div id="tp-dyno"
  data-tp-api-key="YOUR_FREE_TUNERPORTAL_API_KEY"
  data-theme="${theme}"
  data-accent="${accentColor}"
  data-brand="${brandName.trim() || 'YOUR TUNING BRAND'}"
  data-currency="${currency}"
  data-price-standard="${priceStandard}"
  data-price-performance="${pricePerformance}"
  data-price-premium="${pricePremium}"
  data-price-supersport="${priceSupersport}"
  data-price-addon="${addonPrice}">
</div>
<script src="https://api.tunerportal.com/v1/dyno-widget.js" async></script>`;

  const copyEmbedCode = async () => {
    try {
      await navigator.clipboard.writeText(apiEmbedCode);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      ref={sectionRef}
      id="dyno-configurator"
      className={`${
        embedded
          ? 'py-24 lg:py-32 bg-white dark:bg-[#07070a] text-zinc-950 dark:text-white border-b border-zinc-200 dark:border-white/10'
          : 'pt-28 pb-24 bg-white dark:bg-[#07070a] text-zinc-950 dark:text-white min-h-screen'
      } relative overflow-hidden`}
    >
      <div aria-hidden="true" className="absolute inset-0 carbon-grid opacity-30 pointer-events-none" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full blur-[160px] opacity-20"
        style={{ background: accentColor }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" />
                {isDe ? '100 % Kostenlos per API inklusive' : '100% Free via API Included'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-50 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                <Gauge className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                {isDe ? '165+ Hersteller · Live Dyno-Kurven' : '165+ Makes · Live Dyno Curves'}
              </span>
            </div>

            {embedded ? (
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-zinc-950 dark:text-white">
                {isDe
                  ? 'Dein eigener Chiptuning-Konfigurator – kostenlos per API.'
                  : 'Your Own Chiptuning Dyno Configurator — Free via API.'}
              </h2>
            ) : (
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-zinc-950 dark:text-white">
                {isDe
                  ? 'Dein eigener Chiptuning-Konfigurator – kostenlos per API.'
                  : 'Your Own Chiptuning Dyno Configurator — Free via API.'}
              </h1>
            )}
            <p className="mt-4 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {isDe
                ? 'Jeder TunerPortal-Betreiber erhält diesen voll funktionsfähigen Fahrzeug- & Dyno-Konfigurator komplett kostenlos per API für seine eigene Website. Teste ihn jetzt live: ändere Farben, Markenname und deine Verkaufspreise in Echtzeit.'
                : 'Every TunerPortal owner gets this full vehicle & dyno configurator completely free via API for their own website. Test it live right now — customize colors, brand name, and your retail prices in real time.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowApiSnippet((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.09] text-sm font-semibold text-zinc-950 dark:text-white transition-all"
            >
              <Code2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {isDe ? 'Kostenloser API-Code' : 'Free API Embed Code'}
            </button>
            <Link
              href="/register"
              className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-all shadow-lg shadow-red-600/25"
            >
              {isDe ? 'Kostenlos per API sichern' : 'Get It Free via API'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Live White-Label Color & Price Customizer Control Bar */}
        <div className="mb-6 rounded-2xl border border-zinc-200 dark:border-white/15 bg-white/90 dark:bg-[#101016]/90 backdrop-blur-xl p-4 sm:p-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-zinc-200 dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <Palette className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-zinc-800 dark:text-zinc-200">
                {isDe
                  ? 'Live-Customizer: Farben, Design & eigene Preise testen'
                  : 'Live Customizer: Test Colors, Theme & Custom Pricing'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPricesPanel((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  showPricesPanel
                    ? 'bg-zinc-100 dark:bg-white/10 border-zinc-200 dark:border-white/25 text-zinc-950 dark:text-white'
                    : 'bg-zinc-50 dark:bg-white/[0.03] border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {isDe ? 'Preise anpassen' : 'Customize Prices'}
              </button>
              <button
                type="button"
                onClick={resetDefaults}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white border border-zinc-200 dark:border-white/10 hover:border-zinc-200 dark:hover:border-white/20 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Row 1: Colors, Theme, Brand Name */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Accent Color Swatches + Custom Color Picker */}
            <div className="lg:col-span-5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2">
                {isDe ? 'Akzentfarbe wechseln' : 'Switch Accent Color'}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_PRESETS.map((p) => {
                  const active = accentColor.toLowerCase() === p.hex.toLowerCase();
                  return (
                    <button
                      key={p.hex}
                      type="button"
                      title={p.name}
                      aria-label={p.name}
                      onClick={() => setAccentColor(p.hex)}
                      className={`w-7 h-7 rounded-lg transition-transform ${
                        active
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#101016] scale-110'
                          : 'opacity-80 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{ backgroundColor: p.hex }}
                    />
                  );
                })}
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/15 cursor-pointer hover:border-zinc-200 dark:hover:border-white/30 transition-colors">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    aria-label="Custom Hex Color"
                    className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 p-0"
                  />
                  <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 uppercase">{accentColor}</span>
                </label>
              </div>
            </div>

            {/* Dark / Light Theme */}
            <div className="lg:col-span-3">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2">
                {isDe ? 'Design-Modus' : 'Theme Mode'}
              </label>
              <div className="inline-flex rounded-xl bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    theme === 'dark'
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    theme === 'light'
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Light
                </button>
              </div>
            </div>

            {/* Brand Name */}
            <div className="lg:col-span-4">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2">
                {isDe ? 'Dein Firmenname im Konfigurator' : 'Your Brand Name in Widget'}
              </label>
              <input
                type="text"
                value={brandName}
                maxLength={32}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="YOUR TUNING BRAND"
                className="w-full bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/15 rounded-xl px-3.5 py-2 text-sm font-semibold text-zinc-950 dark:text-white focus:outline-none focus:border-red-500/60"
              />
            </div>
          </div>

          {/* Row 2: Live Vehicle Tier Pricing Customizer */}
          {showPricesPanel && (
            <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  {isDe
                    ? 'Eigene Endkundenpreise (werden sofort im Konfigurator aktualisiert)'
                    : 'Your Custom Retail Prices (Update Live Inside the Configurator)'}
                </span>
                <div className="flex items-center gap-3">
                  <div className="inline-flex rounded-lg bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 p-0.5">
                    {CURRENCIES.map((cur) => (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => setCurrency(cur)}
                        className={`px-2 py-1 rounded text-xs font-mono font-bold transition-colors ${
                          currency === cur ? 'bg-zinc-200 dark:bg-white/15 text-zinc-950 dark:text-white' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                        }`}
                      >
                        {cur}
                      </button>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showPrices}
                      onChange={(e) => setShowPrices(e.target.checked)}
                      className="accent-red-600 rounded"
                    />
                    {isDe ? 'Preise anzeigen' : 'Show prices'}
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  {
                    label: isDe ? 'Standard (≤ 249 PS)' : 'Standard (≤ 249 HP)',
                    val: priceStandard,
                    set: setPriceStandard,
                  },
                  {
                    label: isDe ? 'Performance (≥ 250 PS)' : 'Performance (≥ 250 HP)',
                    val: pricePerformance,
                    set: setPricePerformance,
                  },
                  {
                    label: isDe ? 'Premium (≥ 400 PS)' : 'Premium (≥ 400 HP)',
                    val: pricePremium,
                    set: setPricePremium,
                  },
                  {
                    label: isDe ? 'Supersport (≥ 550 PS)' : 'Supersport (≥ 550 HP)',
                    val: priceSupersport,
                    set: setPriceSupersport,
                  },
                  {
                    label: isDe ? 'Software Add-on' : 'Software Add-on',
                    val: addonPrice,
                    set: setAddonPrice,
                  },
                ].map((tier) => (
                  <div
                    key={tier.label}
                    className="rounded-xl bg-zinc-50 dark:bg-black/45 border border-zinc-200 dark:border-white/10 px-3 py-2"
                  >
                    <label className="block text-[10px] font-mono text-zinc-600 dark:text-zinc-400 mb-1 truncate">
                      {tier.label}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={9999}
                        step={10}
                        value={tier.val}
                        onChange={(e) => tier.set(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full bg-transparent text-sm font-mono font-bold text-zinc-950 dark:text-white focus:outline-none"
                      />
                      <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 shrink-0">{currency}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Free API Embed Snippet */}
          {showApiSnippet && (
            <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-white/10">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs text-zinc-700 dark:text-zinc-300">
                  {isDe
                    ? 'Einbindung auf jeder Website (WordPress, Shopify, HTML, Next.js) — API-Key kostenlos in deinem TunerPortal-Admin:'
                    : 'Embed on any website (WordPress, Shopify, HTML, Next.js) — free API key included in your TunerPortal Admin:'}
                </p>
                <button
                  type="button"
                  onClick={copyEmbedCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-xs font-mono text-zinc-950 dark:text-white transition-colors shrink-0"
                >
                  {copiedSnippet ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-white/10 text-[11px] font-mono text-emerald-500 dark:text-emerald-300 overflow-x-auto leading-relaxed">
                {apiEmbedCode}
              </pre>
            </div>
          )}
        </div>

        {/* Live Full-Functioning Dyno Configurator Mount Container */}
        {!shouldBoot ? (
          <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#101016] p-10 text-center space-y-4">
            <p className="font-display text-lg font-bold text-zinc-950 dark:text-white">
              {tDyno('lazyTitle')}
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
              {tDyno('lazyDesc')}
            </p>
            <button
              type="button"
              onClick={() => setShouldBoot(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
            >
              <Gauge className="w-4 h-4" />
              {tDyno('lazyBtn')}
            </button>
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center text-sm text-red-200">
            {loadError}
          </div>
        ) : (
          <div
            ref={mountRef}
            className="dcfg-root"
          />
        )}

      </div>
    </section>
  );
}
