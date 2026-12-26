'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  ShoppingCart,
  CheckCircle2,
  XCircle,
  AlertCircle,
  UploadCloud,
  Database,
  Settings,
  Headphones,
  ShieldCheck,
  Store,
  Cpu,
  Infinity as InfinityIcon,
  FileX2,
  Lock,
  Users,
  Euro,
  Trophy,
  ArrowRight,
  MessageCircle,
  Gem,
  User,
  Building2,
  Wallet,
} from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { PricingCalculator } from '@/components/PricingCalculator';
import { RevenueCalculator } from '@/components/home/RevenueCalculator';
import { PRICING_CONFIG } from '@/config/pricing';
import { getWhatsAppUrl } from '@/config/site';
import { trackEvent } from '@/lib/analytics';

export default function PricingPage() {
  const locale = useLocale();
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);

  const solutionTable = [
    {
      vehicle: isDe ? 'PKW (CAR)' : 'CAR',
      tuning: PRICING_CONFIG.marketplaceRates.car.tuning,
      deact: PRICING_CONFIG.marketplaceRates.car.deact,
      misc: PRICING_CONFIG.marketplaceRates.car.miscle,
    },
    {
      vehicle: isDe ? 'LKW / BUS' : 'TRUCK / BUS',
      tuning: PRICING_CONFIG.marketplaceRates.truck.tuning,
      deact: PRICING_CONFIG.marketplaceRates.truck.deact,
      misc: PRICING_CONFIG.marketplaceRates.truck.miscle,
    },
    {
      vehicle: isDe ? 'LANDWIRTSCHAFT' : 'AGRICULTURE',
      tuning: PRICING_CONFIG.marketplaceRates.agri.tuning,
      deact: PRICING_CONFIG.marketplaceRates.agri.deact,
      misc: PRICING_CONFIG.marketplaceRates.agri.miscle,
    },
    {
      vehicle: isDe ? 'BAUMASCHINEN' : 'CONSTRUCTION',
      tuning: PRICING_CONFIG.marketplaceRates.const.tuning,
      deact: PRICING_CONFIG.marketplaceRates.const.deact,
      misc: PRICING_CONFIG.marketplaceRates.const.miscle,
    },
    {
      vehicle: isDe ? 'MOTORRAD' : 'MOTORCYCLE',
      tuning: PRICING_CONFIG.marketplaceRates.moto.tuning,
      deact: PRICING_CONFIG.marketplaceRates.moto.deact,
      misc: PRICING_CONFIG.marketplaceRates.moto.miscle,
    },
  ];

  const summaryItems = [
    {
      icon: ShoppingCart,
      color: 'text-zinc-900 dark:text-white bg-zinc-100 dark:bg-white/10',
      text: isDe ? (
        <>
          Du kaufst Credits <strong>NUR BEI UNS</strong>, um dein Portal zu betreiben.
        </>
      ) : (
        <>
          You buy credits <strong>ONLY FROM US</strong> to operate your portal.
        </>
      ),
    },
    {
      icon: Users,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
      text: isDe ? (
        <>
          Deine Kunden kaufen <strong>NIEMALS</strong> Credits bei uns – sie kaufen immer direkt bei <strong>DIR</strong>.
        </>
      ) : (
        <>
          Your customers <strong>NEVER</strong> buy credits from us – they always buy directly from <strong>YOU</strong>.
        </>
      ),
    },
    {
      icon: Euro,
      color: 'text-blue-600 dark:text-blue-400 bg-blue-500/10',
      text: isDe
        ? 'Du bestimmst deine eigenen Verkaufspreise und Gewinnmargen.'
        : 'You decide your own prices and profit margins.',
    },
    {
      icon: Settings,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
      text: isDe
        ? 'Nutze deine eigenen Files (1 Credit pro Download), überlass uns alles (Auto Managed) oder kaufe Files im Marketplace.'
        : 'Use your own files (1 credit per download), let us manage everything (Auto Managed), or buy files in the Marketplace.',
    },
    {
      icon: Trophy,
      color: 'text-purple-600 dark:text-purple-400 bg-purple-500/10',
      text: isDe
        ? 'Unser System gibt dir maximale Flexibilität, dein eigenes unabhängiges Fileservice-Unternehmen aufzubauen.'
        : 'Our system gives you maximum flexibility to build your own independent file service business.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7f9] dark:bg-[#07070a] text-zinc-900 dark:text-zinc-100 font-sans">
      <SiteNav />

      <main className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-[1380px] mx-auto space-y-8">
        {/* TOP SECTION: Headline + 1. PURCHASE YOUR CREDITS + THE MOST COMMON MISUNDERSTANDING */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Title Column */}
          <div className="lg:col-span-3 flex flex-col justify-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-red-600 dark:text-red-400 font-semibold mb-3">
              {isDe ? '0 € Einrichtungsgebühr' : '€0 Setup Fee'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-black uppercase tracking-[-0.03em] leading-[0.98] text-zinc-950 dark:text-white mb-4">
              {isDe ? (
                <>
                  WIE UNSER{' '}
                  <span className="text-red-600">CREDIT-SYSTEM</span>{' '}
                  FUNKTIONIERT
                </>
              ) : (
                <>
                  HOW OUR{' '}
                  <span className="text-red-600">CREDIT SYSTEM</span>{' '}
                  WORKS
                </>
              )}
            </h1>
            <p className="text-lg text-zinc-500 dark:text-zinc-400 font-medium">
              {isDe ? 'Einfach. Transparent. Flexibel.' : 'Simple. Transparent. Flexible.'}
            </p>
            <p className="text-xs font-mono text-zinc-500 mt-3">
              1 Credit = 5 € ({isDe ? 'zzgl. MwSt.' : 'excl. VAT'})
            </p>
          </div>

          {/* Center Card: 1. PURCHASE YOUR CREDITS */}
          <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#111116] border border-zinc-200 dark:border-white/10 p-6 sm:p-7 shadow-sm flex flex-col justify-between gap-5">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold uppercase tracking-tight text-zinc-950 dark:text-white mb-4">
                {isDe ? '1. DEINE CREDITS KAUFEN' : '1. PURCHASE YOUR CREDITS'}
              </h2>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <span className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-red-600/25">
                    <ShoppingCart className="w-5 h-5" />
                  </span>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-snug">
                    {isDe
                      ? 'Um dein Portal zu aktivieren, musst du lediglich Credits bei uns aufladen.'
                      : 'To activate your portal, you only need to purchase credits from us.'}
                  </p>
                </div>
                <div className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 text-center shrink-0">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    {isDe ? 'MINDESTAUFLADUNG:' : 'MINIMUM PURCHASE:'}
                  </p>
                  <p className="font-display text-xl font-black text-red-600 dark:text-red-500 mt-0.5 whitespace-nowrap">
                    €50 = 10 CREDITS
                  </p>
                </div>
              </div>
            </div>

            <ul className="space-y-2.5 pt-4 border-t border-zinc-100 dark:border-white/10 text-sm text-zinc-700 dark:text-zinc-300">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0" />
                <span>
                  {isDe
                    ? 'Du entscheidest selbst, wann und wie du deine Credits nutzt.'
                    : 'You decide when and how to use your credits.'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0" />
                <span>
                  {isDe
                    ? 'Es gibt keinen Zwang, sie sofort zu verbrauchen.'
                    : 'There is no obligation to spend them immediately.'}
                </span>
              </li>
            </ul>
          </div>

          {/* Right Highlight Box: THE MOST COMMON MISUNDERSTANDING */}
          <div className="lg:col-span-5 rounded-3xl bg-red-50/70 dark:bg-red-950/20 border-2 border-red-200 dark:border-red-500/30 p-6 sm:p-7 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </span>
              <h2 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-tight text-red-700 dark:text-red-400">
                {isDe ? 'DAS HÄUFIGSTE MISSVERSTÄNDNIS' : 'THE MOST COMMON MISUNDERSTANDING'}
              </h2>
            </div>

            {/* Side-by-side NOT CORRECT vs CORRECT Flow Diagram */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-2xl bg-white dark:bg-[#111116] border border-red-200/70 dark:border-white/10 p-4">
              {/* NOT CORRECT */}
              <div className="sm:col-span-5 flex flex-col items-center text-center sm:border-e border-zinc-200 dark:border-white/10 sm:pe-3 pb-3 sm:pb-0 border-b sm:border-b-0">
                <span className="font-mono text-[11px] font-bold uppercase text-red-600 mb-1">
                  {isDe ? 'NICHT RICHTIG' : 'NOT CORRECT'}
                </span>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-3 leading-tight">
                  {isDe ? 'Deine Kunden kaufen Credits bei uns' : 'Your customers buy credits from us'}
                </p>
                <div className="flex items-center justify-center gap-2 text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-white/10 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </span>
                    <span>{isDe ? 'Kunde' : 'Customer'}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-400 -mt-4" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-white/10 flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <span>{isDe ? 'UNS' : 'US'}</span>
                  </div>
                </div>
                <XCircle className="w-4 h-4 text-red-600 mt-2" />
              </div>

              {/* CORRECT */}
              <div className="sm:col-span-7 flex flex-col items-center text-center">
                <span className="font-mono text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400 mb-1">
                  {isDe ? 'RICHTIG' : 'CORRECT'}
                </span>
                <p className="text-xs text-zinc-700 dark:text-zinc-300 mb-3 leading-tight">
                  {isDe ? (
                    <>
                      Deine Kunden kaufen direkt bei <strong className="text-emerald-600 dark:text-emerald-400">DIR</strong>
                    </>
                  ) : (
                    <>
                      Your customers buy from <strong className="text-emerald-600 dark:text-emerald-400">YOU</strong>
                    </>
                  )}
                </p>
                <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-white/10 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </span>
                    <span>{isDe ? 'Kunde' : 'Customer'}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 -mt-5 shrink-0" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <span className="leading-tight">
                      {isDe ? 'DU' : 'YOU'}
                      <span className="block text-[9px] font-normal text-zinc-500">
                        ({isDe ? 'Dein Portal' : 'Your Portal'})
                      </span>
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 -mt-5 shrink-0" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-white/10 flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <span className="leading-tight">
                      {isDe ? 'UNS' : 'US'}
                      <span className="block text-[9px] font-normal text-zinc-500">
                        ({isDe ? 'Du kaufst Credits' : 'You buy credits'})
                      </span>
                    </span>
                  </div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-1.5" />
              </div>
            </div>

            <p className="text-xs text-center text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {isDe ? (
                <>
                  Du entscheidest über deine Preise, Zahlungsarten und deinen Verkauf.{' '}
                  <strong className="text-red-600 dark:text-red-400">
                    Du kaufst nur Credits bei uns, um dein Portal zu betreiben.
                  </strong>
                </>
              ) : (
                <>
                  You decide your own prices, payment methods and how you sell to your customers.{' '}
                  <strong className="text-red-600 dark:text-red-400">
                    You only buy credits from us to keep your portal running.
                  </strong>
                </>
              )}
            </p>
          </div>
        </section>

        {/* DIVIDER TITLE: HOW YOU CAN USE YOUR CREDITS */}
        <div className="flex items-center gap-4 pt-2">
          <div className="h-px flex-1 bg-zinc-300 dark:bg-white/15" />
          <h2 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-[0.14em] text-zinc-900 dark:text-white text-center">
            {isDe ? 'WIE DU DEINE CREDITS NUTZEN KANNST' : 'HOW YOU CAN USE YOUR CREDITS'}
          </h2>
          <div className="h-px flex-1 bg-zinc-300 dark:bg-white/15" />
        </div>

        {/* MIDDLE ROW: OPTION A + OPTION B (WIDER WITH TABLES) + OPTION C */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* OPTION A: USE YOUR OWN FILES (3.5 cols -> 3.5 -> 3 on 12-grid or 3/6/3!) */}
          <div className="lg:col-span-3 rounded-3xl bg-white dark:bg-[#111116] border border-zinc-200 dark:border-white/10 p-6 shadow-sm flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center shrink-0">
                  <UploadCloud className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-red-600">
                    OPTION A
                  </p>
                  <h3 className="font-display text-lg font-extrabold uppercase text-zinc-950 dark:text-white leading-tight">
                    {isDe ? 'EIGENE FILES NUTZEN' : 'USE YOUR OWN FILES'}
                  </h3>
                </div>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {isDe
                  ? 'Lade deine eigenen Tuning-Files in deine Automatisierung hoch.'
                  : 'Upload your own tuning files into your automation.'}
              </p>

              {/* Two Input Method Tiles */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 text-center flex flex-col items-center justify-center gap-2">
                  <UploadCloud className="w-6 h-6 text-zinc-800 dark:text-zinc-200" />
                  <span className="font-mono text-[10px] font-bold uppercase text-zinc-800 dark:text-zinc-200">
                    {isDe ? 'MANUELLER UPLOAD' : 'MANUAL UPLOAD'}
                  </span>
                </div>
                <Link
                  href="/winols-automation"
                  className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 hover:border-red-500/50 text-center flex flex-col items-center justify-center gap-2 transition-colors"
                >
                  <span className="px-2 py-0.5 rounded border-2 border-zinc-900 dark:border-white font-mono text-[11px] font-black text-zinc-900 dark:text-white">
                    WINOLS
                  </span>
                  <span className="font-mono text-[9px] font-bold uppercase text-zinc-700 dark:text-zinc-300 leading-tight">
                    {isDe ? 'ODER MIT WINOLS LUA PLUGIN' : 'OR WITH OUR WINOLS LUA PLUGIN'}
                  </span>
                </Link>
              </div>

              {/* COST Box + 3-Step Visual Diagram */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-3">
                <p className="font-mono text-[11px] font-extrabold uppercase text-red-600">
                  {isDe ? 'KOSTEN:' : 'COST:'}
                </p>
                <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {isDe ? (
                    <>
                      Wenn ein Kunde eine Datei aus deiner <strong>eigenen Datenbank</strong> lädt, wird{' '}
                      <strong className="text-zinc-950 dark:text-white">1 Credit (5 €)</strong> abgezogen.
                    </>
                  ) : (
                    <>
                      When one of your customers downloads a file from your{' '}
                      <strong>own database</strong>,{' '}
                      <strong className="text-zinc-950 dark:text-white">1 credit (€5)</strong> is deducted from your account.
                    </>
                  )}
                </p>

                <div className="grid grid-cols-3 gap-1.5 pt-2 text-center items-start">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="w-8 h-8 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] leading-tight text-zinc-600 dark:text-zinc-400">
                      {isDe ? 'Kunde bestellt & zahlt an DICH' : 'Customer orders & pays YOU'}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="w-8 h-8 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center">
                      <Database className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] leading-tight text-zinc-600 dark:text-zinc-400">
                      {isDe ? 'Datei aus deiner Datenbank' : 'File from your database'}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="w-8 h-8 rounded-full bg-red-600 text-white font-mono text-xs font-black flex items-center justify-center">
                      1
                    </span>
                    <span className="text-[10px] leading-tight text-zinc-600 dark:text-zinc-400">
                      {isDe ? '1 Credit wird abgezogen' : '1 Credit deducted from you'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300">
              <Wallet className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0" />
              <span className="leading-snug">
                {isDe ? (
                  <>
                    Du verdienst an deinem Kunden. <strong>Wir stellen das System – du behältst den Gewinn.</strong>
                  </>
                ) : (
                  <>
                    You earn money from your customer. <strong>We provide the system – you keep the profit.</strong>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* OPTION B: FULLY MANAGED SERVICE (AUTO MANAGED) — CENTER 6 COLS */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#111116] border border-zinc-200 dark:border-white/10 p-6 sm:p-7 shadow-sm flex flex-col justify-between gap-5">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center shrink-0">
                  <Settings className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-red-600">
                    OPTION B
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold uppercase text-zinc-950 dark:text-white leading-tight">
                    {isDe ? 'VOLLSTÄNDIG BETREUT (AUTO MANAGED)' : 'FULLY MANAGED SERVICE (AUTO MANAGED)'}
                  </h3>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                {isDe
                  ? 'Aktiviere „Auto Managed“ in deinen Fileservice-Einstellungen und wir übernehmen alles.'
                  : 'Enable "Auto Managed" in your File Service and we take care of everything.'}
              </p>

              {/* 3 Service Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                  <UploadCloud className="w-4 h-4 text-zinc-800 dark:text-zinc-200 shrink-0" />
                  <span>{isDe ? 'Alle Files durch unser Profi-Team' : 'All files provided by our professional team'}</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                  <Headphones className="w-4 h-4 text-zinc-800 dark:text-zinc-200 shrink-0" />
                  <span>{isDe ? 'Techniker arbeiten in deinem Firmennamen' : 'Technicians work in the name of your company'}</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                  <ShieldCheck className="w-4 h-4 text-zinc-800 dark:text-zinc-200 shrink-0" />
                  <span>{isDe ? 'Wir übernehmen den Kundensupport' : 'We provide support for your customers'}</span>
                </div>
              </div>

              <p className="text-xs font-semibold text-center text-zinc-800 dark:text-zinc-200">
                {isDe
                  ? 'Ideal bei Urlaub, hoher Auslastung oder zusätzlichem Kapazitätsbedarf.'
                  : 'Ideal when you are on vacation, busy or need extra capacity.'}
              </p>

              {/* CREDIT COSTS PER SOLUTION TABLE + SPECIAL MODULE PRICING */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                {/* Credit Costs Table */}
                <div className="md:col-span-8 rounded-2xl border border-zinc-200 dark:border-white/10 overflow-hidden bg-zinc-50/70 dark:bg-black/30">
                  <div className="px-4 py-2.5 bg-red-50/80 dark:bg-red-500/10 border-b border-zinc-200 dark:border-white/10">
                    <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-red-700 dark:text-red-400">
                      {isDe ? 'CREDIT-KOSTEN PRO LÖSUNG' : 'CREDIT COSTS PER SOLUTION'}
                    </p>
                  </div>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-white/10 text-[10px] font-mono uppercase text-zinc-500">
                        <th className="py-2.5 px-3 text-start">{isDe ? 'Fahrzeug' : 'Vehicle'}</th>
                        <th className="py-2.5 px-2 text-center">Tuning</th>
                        <th className="py-2.5 px-2 text-center">{isDe ? 'Deakt.' : 'Deactivation'}</th>
                        <th className="py-2.5 px-2 text-center">{isDe ? 'Spezial' : 'Misc / Special'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/70 dark:divide-white/10 font-mono">
                      {solutionTable.map((row) => (
                        <tr key={row.vehicle} className="hover:bg-white dark:hover:bg-white/[0.03]">
                          <td className="py-2.5 px-3 font-sans font-semibold text-zinc-900 dark:text-white text-[11px]">
                            {row.vehicle}
                          </td>
                          <td className="py-2.5 px-2 text-center font-bold text-zinc-950 dark:text-white">
                            {row.tuning}
                          </td>
                          <td className="py-2.5 px-2 text-center font-bold text-zinc-950 dark:text-white">
                            {row.deact}
                          </td>
                          <td className="py-2.5 px-2 text-center font-bold text-zinc-950 dark:text-white">
                            {row.misc}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Special Module Pricing */}
                <div className="md:col-span-4 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-black/30 p-3.5 flex flex-col justify-between gap-3">
                  <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-red-700 dark:text-red-400">
                    {isDe ? 'SPEZIALMODULE' : 'SPECIAL MODULE PRICING'}
                  </p>
                  <div className="space-y-2.5 flex-1 flex flex-col justify-center">
                    <div className="p-3 rounded-xl bg-white dark:bg-[#16161d] border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-zinc-800 dark:text-zinc-200 shrink-0" />
                        <span className="font-display text-xs font-extrabold uppercase leading-tight">
                          DTC<br />MODULE
                        </span>
                      </div>
                      <div className="text-end">
                        <p className="font-display text-xl font-black text-zinc-950 dark:text-white leading-none">
                          0.1
                        </p>
                        <p className="font-mono text-[9px] uppercase text-zinc-500 mt-0.5">
                          {isDe ? 'CREDIT / FILE' : 'CREDIT PER FILE'}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-[#16161d] border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-zinc-800 dark:text-zinc-200 shrink-0" />
                        <span className="font-display text-xs font-extrabold uppercase leading-tight">
                          CVN<br />MODULE
                        </span>
                      </div>
                      <div className="text-end">
                        <p className="font-display text-xl font-black text-zinc-950 dark:text-white leading-none">
                          1
                        </p>
                        <p className="font-mono text-[9px] uppercase text-zinc-500 mt-0.5">
                          {isDe ? 'CREDIT / FILE' : 'CREDIT PER FILE'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-red-50/70 dark:bg-red-500/10 border border-red-200/70 dark:border-red-500/20 text-center text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              {isDe
                ? 'Unser Team stellt die Dateien fertig und leistet Support im Namen deines Unternehmens.'
                : 'Our team completes the files and provides support in your company name.'}
            </div>
          </div>

          {/* OPTION C: MARKETPLACE (HANDED OFF) — RIGHT 3 COLS */}
          <div className="lg:col-span-3 rounded-3xl bg-white dark:bg-[#111116] border border-zinc-200 dark:border-white/10 p-6 shadow-sm flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-red-600">
                    OPTION C
                  </p>
                  <h3 className="font-display text-lg font-extrabold uppercase text-zinc-950 dark:text-white leading-tight">
                    MARKETPLACE <span className="block text-xs font-bold text-zinc-500">(HANDED OFF)</span>
                  </h3>
                </div>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {isDe
                  ? 'Wenn Auto Managed nicht aktiv ist, kannst du jederzeit einzelne Dateien bedarfsgerecht bei uns zukaufen.'
                  : 'If Auto Managed is not active, you can purchase files from us whenever you need them.'}
              </p>

              {/* Branded Marketplace Badge */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-red-600/25">
                  <Store className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-black italic tracking-tight text-zinc-950 dark:text-white">
                    TUNER<span className="text-red-600">PORTAL</span>
                  </p>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                    MARKETPLACE
                  </p>
                </div>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {isDe
                  ? 'Nutze die Option „Handed Off“, um auf unseren Marketplace zuzugreifen und nur die Datei zu kaufen, die du gerade brauchst.'
                  : 'Use the "Handed Off" option to access our Marketplace and buy the file only when you need it.'}
              </p>

              <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                {(isDe
                  ? [
                      'Maximale Flexibilität',
                      'Meistens eigene Files nutzen',
                      'Bei Bedarf gezielt zukaufen',
                    ]
                  : [
                      'Maximum flexibility',
                      'Use your own files most of the time',
                      'Buy from us when needed',
                    ]
                ).map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0" />
                    <span className="text-xs sm:text-sm font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 flex items-center justify-center gap-2 text-red-700 dark:text-red-400">
              <Gem className="w-5 h-5 shrink-0" />
              <span className="font-display text-sm font-black uppercase tracking-wide">
                {isDe ? 'DU BEHÄLTST DIE KONTROLLE.' : 'YOU STAY IN CONTROL.'}
              </span>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH DARK BANNER: AI SOLUTIONS – YOURS FOREVER */}
        <section className="rounded-3xl bg-[#0a0a0f] text-white border border-zinc-800 dark:border-white/10 p-6 sm:p-8 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 flex items-center gap-4">
            <span className="w-14 h-14 rounded-2xl bg-red-600/15 border border-red-500/30 text-red-500 flex items-center justify-center shrink-0">
              <Cpu className="w-7 h-7" />
            </span>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold uppercase text-red-500">
                {isDe ? 'AI SOLUTIONS – FÜR IMMER DEIN EIGENTUM' : 'AI SOLUTIONS – YOURS FOREVER'}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-snug mt-1">
                {isDe
                  ? 'Jede AI-Lösung, die du über unsere Plattform erwirbst, geht dauerhaft in deine eigene Datenbank über.'
                  : 'Every AI solution you purchase through our platform becomes your permanent property.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-center border-y lg:border-y-0 lg:border-x border-white/10 py-4 lg:py-0 lg:px-4">
            <div className="flex flex-col items-center gap-1.5">
              <InfinityIcon className="w-6 h-6 text-zinc-300" />
              <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-zinc-200 leading-tight">
                {isDe ? 'KEINE LAUFENDEN GEBÜHREN' : 'NO RECURRENT FEES'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <FileX2 className="w-6 h-6 text-zinc-300" />
              <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-zinc-200 leading-tight">
                {isDe ? 'KEINE ABOS' : 'NO SUBSCRIPTIONS'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <ShieldCheck className="w-6 h-6 text-zinc-300" />
              <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-zinc-200 leading-tight">
                {isDe ? 'KEINE FOLGEKOSTEN' : 'NO ADDITIONAL OWNERSHIP COSTS'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="p-4 rounded-2xl bg-red-600 text-white flex items-center gap-3 shadow-lg shadow-red-600/30">
              <Lock className="w-7 h-7 shrink-0" />
              <p className="font-display text-xs sm:text-sm font-extrabold uppercase leading-tight">
                {isDe
                  ? 'EINMAL GEKAUFT, GEHÖRT DIR DIE AI-LÖSUNG FÜR IMMER.'
                  : 'ONCE PURCHASED, THE AI SOLUTION BELONGS TO YOU FOREVER.'}
              </p>
            </div>
          </div>
        </section>

        {/* BOTTOM SUMMARY STRIP (5 VISUAL POINTS FROM good-pricing.png) */}
        <section className="rounded-3xl bg-white dark:bg-[#111116] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 shadow-sm">
          <p className="font-display text-center text-sm font-extrabold uppercase tracking-[0.2em] text-zinc-900 dark:text-white mb-6">
            {isDe ? 'ZUSAMMENFASSUNG' : 'SUMMARY'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {summaryItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/10"
                >
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-7 pt-6 border-t border-zinc-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {isDe
                ? 'Alle Betreiber-Credit-Preise verstehen sich netto zzgl. ggf. MwSt. Externe Domainkosten fallen direkt bei deinem Domainanbieter an.'
                : 'All operator credit prices are stated net (excl. VAT). External domain fees are paid directly to your registrar.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                onClick={() => trackEvent('sign_up_start', { locale, location: 'pricing_summary' })}
                className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
              >
                {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { locale, location: 'pricing_page' })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-white/15 text-sm font-semibold text-zinc-900 dark:text-white hover:border-[#25D366] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* INTERACTIVE MASTER FILE CREDIT CALCULATOR */}
        <section className="pt-4">
          <PricingCalculator />
        </section>

        {/* INTERACTIVE REVENUE & MARGIN TELEMETRY CALCULATOR */}
        <section className="pt-2 pb-10">
          <RevenueCalculator />
        </section>
      </main>
    </div>
  );
}
