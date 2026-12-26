'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { PlugZap } from 'lucide-react';

interface BrandItem {
  id: string;
  name: string;
  apiBadge: string;
  category: string;
  href: string;
  renderLogo: () => React.ReactNode;
}

const BRANDS: BrandItem[] = [
  {
    id: 'flex',
    name: 'Magicmotorsport FLEX API',
    apiBadge: 'SLAVE API',
    category: 'Auto Decrypt / Encrypt',
    href: '/api-integration',
    renderLogo: () => (
      <div className="flex items-center gap-2.5">
        <img
          src="/logos/magicmotorsport.svg"
          alt="Magicmotorsport"
          className="h-5 w-auto object-contain opacity-90 group-hover:opacity-100 transition-opacity"
          loading="lazy"
        />
        <span className="h-4 w-px bg-zinc-200 dark:bg-white/15" />
        <img
          src="/logos/flex.svg"
          alt="FLEX"
          className="h-6 w-auto object-contain"
          loading="lazy"
        />
      </div>
    ),
  },
  {
    id: 'winols',
    name: 'WinOLS LUA API',
    apiBadge: 'LUA API',
    category: 'Automation Bridge',
    href: '/winols-automation',
    renderLogo: () => (
      <div className="rounded-lg overflow-hidden border border-sky-400/20 bg-white dark:bg-[#020817] px-2 py-1 shadow-sm">
        <img
          src="/logos/winols.png"
          alt="WinOLS 5"
          className="h-7 w-auto object-contain"
          loading="lazy"
        />
      </div>
    ),
  },
  {
    id: 'autotuner',
    name: 'AutoTuner API',
    apiBadge: 'DIRECT API',
    category: 'OBD & Bench Slaves',
    href: '/integrations/autotuner',
    renderLogo: () => (
      <div className="flex items-center gap-2.5">
        <img
          src="/logos/autotuner.png"
          alt="AutoTuner"
          className="h-7 w-7 rounded-md object-contain shadow-sm"
          loading="lazy"
        />
        <span className="font-display font-extrabold italic text-base tracking-tight text-zinc-950 dark:text-white">
          AUTO<span className="text-[#ff9e00]">TUNER</span>
        </span>
      </div>
    ),
  },
  {
    id: 'kess3',
    name: 'Alientech KESS3 API',
    apiBadge: 'SLAVE API',
    category: 'Master / Slave Sync',
    href: '/integrations/alientech-kess3',
    renderLogo: () => (
      <div className="flex items-center gap-2.5">
        <img
          src="/logos/alientech.webp"
          alt="Alientech"
          className="h-5 w-auto object-contain"
          loading="lazy"
        />
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 border border-zinc-200 dark:border-white/15">
          <img
            src="/logos/kess3.svg"
            alt="KESS3"
            className="h-4 w-4 object-contain invert"
            loading="lazy"
          />
          <span className="font-display font-extrabold text-xs tracking-wider text-zinc-950 dark:text-white">
            KESS3
          </span>
        </span>
      </div>
    ),
  },
  {
    id: 'bflash',
    name: 'bFlash API',
    apiBadge: 'SLAVE API',
    category: 'Master / Slave Sync',
    href: '/api-integration',
    renderLogo: () => (
      <img
        src="/logos/bflash.svg"
        alt="bFlash"
        className="h-6 w-auto object-contain"
        loading="lazy"
      />
    ),
  },
  {
    id: 'evc',
    name: 'EVC Reseller API',
    apiBadge: 'RESELLER API',
    category: 'Credit Sync',
    href: '/evc-reseller-portal',
    renderLogo: () => (
      <div className="rounded-lg bg-white/95 px-2.5 py-1 shadow-sm">
        <img
          src="/logos/evc.png"
          alt="EVC electronic"
          className="h-6 w-auto object-contain"
          loading="lazy"
        />
      </div>
    ),
  },
  {
    id: 'stripe',
    name: 'Stripe Payment API',
    apiBadge: 'PAYMENT API',
    category: 'Instant Checkout',
    href: '/payment-integration',
    renderLogo: () => (
      <img
        src="/logos/stripe.svg"
        alt="Stripe"
        className="h-6 w-auto object-contain"
        loading="lazy"
      />
    ),
  },
  {
    id: 'paypal',
    name: 'PayPal Payment API',
    apiBadge: 'PAYMENT API',
    category: 'Instant Checkout',
    href: '/payment-integration',
    renderLogo: () => (
      <div className="rounded-lg bg-white/95 px-2.5 py-1 shadow-sm">
        <img
          src="/logos/paypal.svg"
          alt="PayPal"
          className="h-5 w-auto object-contain"
          loading="lazy"
        />
      </div>
    ),
  },
  {
    id: 'mollie',
    name: 'Mollie Payment API',
    apiBadge: 'PAYMENT API',
    category: 'EU Payments',
    href: '/payment-integration',
    renderLogo: () => (
      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-white text-black font-display font-black text-base tracking-[-0.04em] lowercase leading-none">
        mollie
      </span>
    ),
  },
];

export function BrandLogosBar() {
  const locale = useLocale();
  const isDe = locale === 'de';
  const doubled = [...BRANDS, ...BRANDS];

  return (
    <section className="relative bg-white dark:bg-[#0b0b10] border-y border-zinc-200 dark:border-white/10 py-9 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 mb-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <PlugZap className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-500 dark:text-emerald-300">
              {isDe ? 'Direkt integrierte Hersteller-APIs' : 'Native Manufacturer & Payment APIs Integrated'}
            </span>
          </div>
          <p className="text-sm text-zinc-700 dark:text-zinc-300 max-w-2xl">
            {isDe
              ? 'Alle führenden Master/Slave-Tools, WinOLS LUA, EVC Reseller und Zahlungsanbieter sind per nativer API direkt in dein Portal integriert – einfach API-Key hinterlegen und automatisieren.'
              : 'Leading Master/Slave flashing tools, WinOLS LUA, EVC Reseller, and payment providers are natively integrated via API inside your portal — connect your API key in seconds.'}
          </p>
        </div>
        <Link
          href="/api-integration"
          className="font-mono text-[11px] text-red-600 dark:text-red-400 hover:text-red-500 dark:hover:text-red-300 transition-colors shrink-0"
        >
          {isDe ? 'Alle API-Integrationen ansehen →' : 'Explore all API integrations →'}
        </Link>
      </div>

      {/* Kinetic Infinite Logo Track */}
      <div dir="ltr" className="marquee-wrap relative overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white dark:from-[#0b0b10] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white dark:from-[#0b0b10] to-transparent z-10" />

        <div className="marquee-track items-center gap-4 py-1">
          {doubled.map((brand, idx) => (
            <Link
              key={`${brand.id}-${idx}`}
              href={brand.href as any}
              aria-label={brand.name}
              className="group shrink-0 flex items-center gap-4 h-[72px] px-5 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] border border-zinc-200 dark:border-white/10 hover:border-emerald-400/35 transition-all duration-300 hover:-translate-y-0.5"
            >
              {brand.renderLogo()}
              <span className="h-6 w-px bg-zinc-100 dark:bg-white/10" />
              <div className="flex flex-col gap-0.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  {brand.apiBadge}
                </span>
                <span className="font-mono text-[10px] text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 transition-colors">
                  {brand.category}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 text-[10px] text-zinc-500">
        {isDe
          ? 'Alle genannten Marken und Logos sind Eigentum ihrer jeweiligen Rechteinhaber und kennzeichnen technische API-Integrationen bzw. Schnittstellenkompatibilität.'
          : 'All trademarks and logos belong to their respective owners and are shown strictly to indicate native API integrations and technical compatibility.'}
      </p>
    </section>
  );
}
