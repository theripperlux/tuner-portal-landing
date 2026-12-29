'use client';

import { useState } from 'react';
import { Link } from '@/i18n/routing';
import { ArrowRight, Info } from 'lucide-react';
import { useLocale } from 'next-intl';
import { PRICING_CONFIG } from '@/config/pricing';
import { trackEvent } from '@/lib/analytics';

interface ScenarioPreset {
  id: string;
  labelEn: string;
  labelDe: string;
  filesPerDay: number;
  workingDays: number;
  avgSellPrice: number;
  ownSharePct: number;
  marketplaceAvgCost: number;
  otherCosts: number;
}

const PRESETS: ScenarioPreset[] = [
  {
    id: 'example100',
    labelEn: '100 Files × €50',
    labelDe: '100 Files × 50 €',
    filesPerDay: 5,
    workingDays: 20,
    avgSellPrice: 50,
    ownSharePct: 100,
    marketplaceAvgCost: 45,
    otherCosts: 0,
  },
  {
    id: 'starter',
    labelEn: 'Starter Shop',
    labelDe: 'Einsteiger',
    filesPerDay: 2,
    workingDays: 20,
    avgSellPrice: 60,
    ownSharePct: 50,
    marketplaceAvgCost: 45,
    otherCosts: 50,
  },
  {
    id: 'scaling',
    labelEn: 'Dealer Network',
    labelDe: 'Händlernetzwerk',
    filesPerDay: 15,
    workingDays: 22,
    avgSellPrice: 55,
    ownSharePct: 85,
    marketplaceAvgCost: 45,
    otherCosts: 250,
  },
];

export function RevenueCalculator() {
  const locale = useLocale();
  const isDe = locale === 'de';

  const [filesPerDay, setFilesPerDay] = useState(5);
  const [workingDays, setWorkingDays] = useState(20);
  const [avgSellPrice, setAvgSellPrice] = useState(50);
  const [ownSharePct, setOwnSharePct] = useState(100);
  const [marketplaceAvgCost, setMarketplaceAvgCost] = useState(45);
  const [otherCosts, setOtherCosts] = useState(0);
  const [activePreset, setActivePreset] = useState<string>('example100');

  const ownPlatformCost = PRICING_CONFIG.ownFileEur;
  const marketplaceSharePct = 100 - ownSharePct;

  const monthlyOrders = Math.max(0, Math.round(filesPerDay * workingDays));
  const ownOrders = Math.round((monthlyOrders * ownSharePct) / 100);
  const marketplaceOrders = monthlyOrders - ownOrders;

  const monthlyRevenue = monthlyOrders * avgSellPrice;
  const monthlyPlatformCosts = ownOrders * ownPlatformCost + marketplaceOrders * marketplaceAvgCost;
  const monthlyGrossProfit = monthlyRevenue - monthlyPlatformCosts - otherCosts;

  const annualRevenue = monthlyRevenue * 12;
  const annualPlatformCosts = monthlyPlatformCosts * 12;
  const annualGrossProfit = monthlyGrossProfit * 12;

  const platformBarPct =
    monthlyRevenue > 0 ? Math.min(100, Math.round((monthlyPlatformCosts / monthlyRevenue) * 100)) : 0;
  const otherBarPct =
    monthlyRevenue > 0 ? Math.min(100 - platformBarPct, Math.round((otherCosts / monthlyRevenue) * 100)) : 0;
  const marginBarPct = Math.max(0, 100 - platformBarPct - otherBarPct);

  const fmt = (n: number) =>
    new Intl.NumberFormat(isDe ? 'de-DE' : 'en-IE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(n);

  const applyPreset = (p: ScenarioPreset) => {
    setFilesPerDay(p.filesPerDay);
    setWorkingDays(p.workingDays);
    setAvgSellPrice(p.avgSellPrice);
    setOwnSharePct(p.ownSharePct);
    setMarketplaceAvgCost(p.marketplaceAvgCost);
    setOtherCosts(p.otherCosts);
    setActivePreset(p.id);
    trackEvent('pricing_calculator_used', { locale, scenario: p.id });
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-[#09090d] text-zinc-950 dark:text-white border border-zinc-800 dark:border-white/10 shadow-2xl shadow-black/25 overflow-hidden relative">
      <div className="absolute inset-0 carbon-grid opacity-35 pointer-events-none" />

      {/* Top Telemetry Bar */}
      <div className="relative z-10 p-6 sm:p-8 lg:p-10 border-b border-zinc-200 dark:border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="font-mono text-xs font-semibold text-red-500">07 /</span>
            <span className="h-px w-8 bg-white/20" />
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-400">
              {isDe ? 'Umsatz- & Margen-Simulator' : 'Revenue & Margin Telemetry'}
            </span>
          </div>
          <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em]">
            {isDe
              ? 'Kalkuliere dein eigenes Fileservice-Geschäft.'
              : 'Model Your White-Label Unit Economics.'}
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono font-semibold border transition-all ${
                activePreset === p.id
                  ? 'bg-white text-zinc-950 border-white shadow-sm'
                  : 'bg-zinc-50 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:border-zinc-200 dark:hover:border-white/30'
              }`}
            >
              {isDe ? p.labelDe : p.labelEn}
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Precision Controls */}
        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 space-y-6 border-b lg:border-b-0 lg:border-e border-zinc-200 dark:border-white/10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <label htmlFor="rc-files-day" className="text-zinc-600 dark:text-zinc-400 font-medium">
                  {isDe ? 'Files / Tag' : 'Files / day'}
                </label>
                <span className="font-mono font-bold text-zinc-950 dark:text-white tabular-nums">{filesPerDay}</span>
              </div>
              <input
                id="rc-files-day"
                type="range"
                min={1}
                max={40}
                value={filesPerDay}
                onChange={(e) => {
                  setFilesPerDay(Number(e.target.value));
                  setActivePreset('custom');
                }}
                className="w-full tp-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <label htmlFor="rc-days" className="text-zinc-600 dark:text-zinc-400 font-medium">
                  {isDe ? 'Arbeitstage / Monat' : 'Working days / mo'}
                </label>
                <span className="font-mono font-bold text-zinc-950 dark:text-white tabular-nums">{workingDays}</span>
              </div>
              <input
                id="rc-days"
                type="range"
                min={5}
                max={30}
                value={workingDays}
                onChange={(e) => {
                  setWorkingDays(Number(e.target.value));
                  setActivePreset('custom');
                }}
                className="w-full tp-slider"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <label htmlFor="rc-sell" className="text-zinc-600 dark:text-zinc-400 font-medium">
                {isDe ? 'Ø Verkaufspreis pro File' : 'Avg. selling price per file'}
              </label>
              <span className="font-mono font-bold text-zinc-950 dark:text-white tabular-nums">{avgSellPrice} €</span>
            </div>
            <input
              id="rc-sell"
              type="range"
              min={20}
              max={200}
              step={5}
              value={avgSellPrice}
              onChange={(e) => {
                setAvgSellPrice(Number(e.target.value));
                setActivePreset('custom');
              }}
              className="w-full tp-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <label htmlFor="rc-own-share" className="text-zinc-600 dark:text-zinc-400 font-medium">
                {isDe
                  ? `Eigene Files (${ownSharePct}%) vs. Marketplace (${marketplaceSharePct}%)`
                  : `Own Files (${ownSharePct}%) vs. Marketplace (${marketplaceSharePct}%)`}
              </label>
              <span className="font-mono font-bold text-zinc-950 dark:text-white tabular-nums">
                {ownOrders} / {marketplaceOrders}
              </span>
            </div>
            <input
              id="rc-own-share"
              type="range"
              min={0}
              max={100}
              step={5}
              value={ownSharePct}
              onChange={(e) => {
                setOwnSharePct(Number(e.target.value));
                setActivePreset('custom');
              }}
              className="w-full tp-slider"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label htmlFor="rc-mkt-cost" className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
                {isDe ? 'Ø Marketplace-Kosten (€)' : 'Avg. Marketplace cost (€)'}
              </label>
              <input
                id="rc-mkt-cost"
                type="number"
                min={15}
                max={120}
                value={marketplaceAvgCost}
                onChange={(e) => {
                  setMarketplaceAvgCost(Math.max(0, Number(e.target.value) || 0));
                  setActivePreset('custom');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 font-mono text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label htmlFor="rc-other" className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
                {isDe ? 'Weitere Kosten / Monat (€)' : 'Other monthly costs (€)'}
              </label>
              <input
                id="rc-other"
                type="number"
                min={0}
                max={10000}
                step={25}
                value={otherCosts}
                onChange={(e) => {
                  setOtherCosts(Math.max(0, Number(e.target.value) || 0));
                  setActivePreset('custom');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 font-mono text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-white/10">
            {isDe
              ? `Bestätigte Plattformkosten: 1 Credit = ${ownPlatformCost} € je eigenem File · Setup: 0 €`
              : `Confirmed platform rate: 1 Credit = €${ownPlatformCost} per own file · Setup: €0`}
          </p>
        </div>

        {/* Right Live Output Readout */}
        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 bg-zinc-50 dark:bg-white/[0.02] flex flex-col justify-between gap-6">
          <div className="space-y-6">
            {/* Hero Margin Readout */}
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-white/10">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1">
                  {isDe ? 'Geschätzter Rohertrag / Monat' : 'Est. Monthly Gross Margin'}
                </p>
                <p className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white tabular-nums">
                  {fmt(monthlyGrossProfit)}
                </p>
              </div>
              <div className="text-end">
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1">
                  {isDe ? 'Jahres-Rohertrag' : 'Annualized Margin'}
                </p>
                <p className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {fmt(annualGrossProfit)}
                </p>
              </div>
            </div>

            {/* 3 Inline Telemetry Counters */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase text-zinc-500">
                  {isDe ? 'Aufträge / Mo' : 'Orders / Mo'}
                </p>
                <p className="font-mono text-xl font-bold text-zinc-950 dark:text-white tabular-nums mt-1">
                  {monthlyOrders}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase text-zinc-500">
                  {isDe ? 'Umsatz / Mo' : 'Revenue / Mo'}
                </p>
                <p className="font-mono text-xl font-bold text-zinc-950 dark:text-white tabular-nums mt-1">
                  {fmt(monthlyRevenue)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase text-zinc-500">
                  {isDe ? 'Plattform / Mo' : 'Platform / Mo'}
                </p>
                <p className="font-mono text-xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-1">
                  {fmt(monthlyPlatformCosts)}
                </p>
              </div>
            </div>

            {/* Sleek Animated Split Bar */}
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs font-mono text-zinc-600 dark:text-zinc-400">
                <span>{isDe ? 'Kosten- / Margen-Verhältnis' : 'Cost vs. Margin Split'}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{marginBarPct}% MARGIN</span>
              </div>
              <div className="w-full h-3 rounded-full overflow-hidden bg-zinc-100 dark:bg-white/10 flex">
                <div
                  style={{ width: `${platformBarPct}%` }}
                  className="bg-red-500 h-full transition-all duration-300"
                />
                {otherBarPct > 0 && (
                  <div
                    style={{ width: `${otherBarPct}%` }}
                    className="bg-amber-400 h-full transition-all duration-300"
                  />
                )}
                <div
                  style={{ width: `${marginBarPct}%` }}
                  className="bg-emerald-500 h-full transition-all duration-300"
                />
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
                <span>
                  {isDe ? 'Jahresumsatz' : 'Annual Rev.'}: <strong className="text-zinc-800 dark:text-zinc-200">{fmt(annualRevenue)}</strong>
                </span>
                <span>
                  {isDe ? 'Plattform / Jahr' : 'Platform / Yr'}: <strong className="text-red-600 dark:text-red-400">{fmt(annualPlatformCosts)}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-[11px] text-zinc-500 flex items-start gap-2 leading-relaxed">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                {isDe
                  ? 'Unverbindliche Beispielrechnung vor Steuern, Zahlungsgebühren und weiteren Betriebskosten. Keine Einnahmegarantie.'
                  : 'Non-binding illustrative calculation before taxes, payment gateway fees, and operating overhead. No guaranteed earnings.'}
              </span>
            </p>
            <Link
              href="/register"
              onClick={() => trackEvent('sign_up_start', { locale, location: 'revenue_calculator' })}
              className="btn-shimmer w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
            >
              {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
