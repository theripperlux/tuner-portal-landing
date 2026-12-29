'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  Database,
  Headphones,
  Store,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

type OperatingMode = 'self' | 'hybrid' | 'managed';

export function BusinessModelsSection() {
  const t = useTranslations('HomeV2.modes');
  const [selected, setSelected] = useState<OperatingMode>('hybrid');

  const modes: Record<
    OperatingMode,
    {
      title: string;
      tag: string;
      cost: string;
      icon: React.ComponentType<{ className?: string }>;
      headline: string;
      summary: string;
      bullets: [string, string, string, string];
      href: React.ComponentProps<typeof Link>['href'];
      cta: string;
      screenshot: string;
      screenCaption: string;
      accentBadge: string;
    }
  > = {
    self: {
      title: t('tabSelf'),
      tag: t('selfTag'),
      cost: t('selfCost'),
      icon: Database,
      headline: t('selfHeadline'),
      summary: t('selfSummary'),
      bullets: [t('selfB1'), t('selfB2'), t('selfB3'), t('selfB4')],
      href: '/winols-automation',
      cta: t('selfCta'),
      screenshot: '/screenshots/interceptor/dashbord.png',
      screenCaption: t('screenCaptionSelf'),
      accentBadge: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30',
    },
    hybrid: {
      title: t('tabHybrid'),
      tag: t('hybridTag'),
      cost: t('hybridCost'),
      icon: Store,
      headline: t('hybridHeadline'),
      summary: t('hybridSummary'),
      bullets: [t('hybridB1'), t('hybridB2'), t('hybridB3'), t('hybridB4')],
      href: '/tuning-file-marketplace',
      cta: t('hybridCta'),
      // Real queue UI showing per-file "Send to Platform" hand-off button (not Auto-Managed toggle!)
      screenshot: '/screenshots/admin-file-services.png',
      screenCaption: t('screenCaptionHybrid'),
      accentBadge: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
    },
    managed: {
      title: t('tabManaged'),
      tag: t('managedTag'),
      cost: t('managedCost'),
      icon: Headphones,
      headline: t('managedHeadline'),
      summary: t('managedSummary'),
      bullets: [t('managedB1'), t('managedB2'), t('managedB3'), t('managedB4')],
      href: '/auto-managed-file-service',
      cta: t('managedCta'),
      // Real Workflow Settings UI showing the 1-click Auto-Managed switch enabled
      screenshot: '/screenshots/Workflow_dark.png',
      screenCaption: t('screenCaptionManaged'),
      accentBadge: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30',
    },
  };

  const active = modes[selected];
  const ActiveIcon = active.icon;

  const comparisonRows = [
    {
      label: t('rowDb'),
      self: t('rowDbSelf'),
      hybrid: t('rowDbHybrid'),
      managed: t('rowDbManaged'),
    },
    {
      label: t('rowFiles'),
      self: t('rowFilesSelf'),
      hybrid: t('rowFilesHybrid'),
      managed: t('rowFilesManaged'),
    },
    {
      label: t('rowSupport'),
      self: t('rowSupportSelf'),
      hybrid: t('rowSupportHybrid'),
      managed: t('rowSupportManaged'),
    },
    {
      label: t('rowTransfer'),
      self: t('rowTransferSelf'),
      hybrid: t('rowTransferHybrid'),
      managed: t('rowTransferManaged'),
    },
    {
      label: t('rowCost'),
      self: t('rowCostSelf'),
      hybrid: t('rowCostHybrid'),
      managed: t('rowCostManaged'),
    },
    {
      label: t('rowPayouts'),
      self: t('rowPayoutsAll'),
      hybrid: t('rowPayoutsAll'),
      managed: t('rowPayoutsAll'),
    },
    {
      label: t('rowSwitch'),
      self: t('rowSwitchAll'),
      hybrid: t('rowSwitchAll'),
      managed: t('rowSwitchAll'),
    },
  ];

  return (
    <section
      id="operating-modes"
      className="py-20 lg:py-28 bg-white dark:bg-[#060608] border-b border-zinc-200 dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3.5">
              <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400 shrink-0 whitespace-nowrap">
                03 /
              </span>
              <span className="h-px w-8 bg-zinc-300 dark:bg-white/20 shrink-0" />
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-300">
                {t('eyebrow')}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.06]">
              {t('title')}
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {t('subtitle')}
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <RefreshCw className="w-3 h-3" />
              {t('switchBadge')}
            </span>

            {/* Interactive Mode Switcher Tabs */}
            <div
              role="tablist"
              aria-label={t('eyebrow')}
              className="inline-flex p-1.5 rounded-2xl bg-zinc-100 dark:bg-[#121217] border border-zinc-200 dark:border-white/15"
            >
              {(['self', 'hybrid', 'managed'] as const).map((key) => {
                const m = modes[key];
                const isAct = selected === key;
                return (
                  <button
                    key={key}
                    id={`mode-tab-${key}`}
                    type="button"
                    role="tab"
                    aria-selected={isAct}
                    aria-controls="mode-tabpanel"
                    onClick={() => setSelected(key)}
                    className={`px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                      isAct
                        ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {m.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Active Mode Stage */}
        <div
          id="mode-tabpanel"
          role="tabpanel"
          aria-labelledby={`mode-tab-${selected}`}
          className="rounded-3xl bg-zinc-50 dark:bg-[#101015] border border-zinc-200 dark:border-white/15 p-6 sm:p-8 lg:p-10 mb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left: Details + Bullets */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border font-mono text-xs font-semibold ${active.accentBadge}`}
              >
                <ActiveIcon className="w-3.5 h-3.5" />
                {active.tag}
              </span>
              <span className="font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-200 px-2.5 py-1 rounded-lg bg-white dark:bg-white/[0.05] border border-zinc-200 dark:border-white/15">
                {active.cost}
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white leading-snug">
              {active.headline}
            </h3>

            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {active.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {active.bullets.map((b) => (
                <div
                  key={b}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-white dark:bg-[#16161d] border border-zinc-200/80 dark:border-white/10 text-xs sm:text-sm text-zinc-800 dark:text-zinc-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href={active.href}
                className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline"
              >
                {active.cta}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          {/* Right: Synchronized Responsibility Visual (No Arbitrary Hybrid %) + Mode-Accurate Screenshot */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#16161d] border border-zinc-200 dark:border-white/15 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-white/10">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{t('brandLockBadge')}</span>
                </span>
              </div>

              {/* Row 1: Brand, Domain, Pricing & Direct Payouts — ALWAYS YOU */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-3">
                  <span className="text-zinc-700 dark:text-zinc-200 font-medium">
                    {t('splitBrand')}
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0 whitespace-nowrap">
                    {t('ownerYou')}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-emerald-500" />
              </div>

              {/* Row 2: ECU File Processing — Discrete Ownership or Per-File Choice (No arbitrary %) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-3">
                  <span className="text-zinc-700 dark:text-zinc-200 font-medium">
                    {t('splitFiles')}
                  </span>
                  <span className="font-mono font-bold text-zinc-950 dark:text-white shrink-0 whitespace-nowrap">
                    {selected === 'self'
                      ? t('ownerYou')
                      : selected === 'hybrid'
                        ? t('ownerYouOrTp')
                        : t('ownerTpWhiteLabel')}
                  </span>
                </div>
                {selected === 'hybrid' ? (
                  <div className="space-y-1">
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="h-2 rounded-full bg-emerald-500" />
                      <div className="h-2 rounded-full bg-amber-500 border border-amber-400/50" />
                    </div>
                    <p className="text-[11px] font-mono text-zinc-600 dark:text-zinc-300">
                      {t('hybridChoiceLabel')}
                    </p>
                  </div>
                ) : (
                  <div
                    className={`h-2 rounded-full ${
                      selected === 'self' ? 'bg-emerald-500' : 'bg-red-500'
                    }`}
                  />
                )}
              </div>

              {/* Row 3: Order-Related Support — Strictly Synchronized with Table & Specs */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-3">
                  <span className="text-zinc-700 dark:text-zinc-200 font-medium">
                    {t('splitSupport')}
                  </span>
                  <span className="font-mono font-bold text-zinc-950 dark:text-white shrink-0 whitespace-nowrap">
                    {selected === 'managed' ? t('ownerTpWhiteLabel') : t('hybridSupportOwner')}
                  </span>
                </div>
                <div
                  className={`h-2 rounded-full ${
                    selected === 'managed' ? 'bg-red-500' : 'bg-emerald-500'
                  }`}
                />
                {selected === 'hybrid' && (
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-300">
                    {t('hybridSupportHint')}
                  </p>
                )}
              </div>
            </div>

            {/* Mode-Specific Real Product Screenshot Card */}
            <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/15 bg-black shadow-lg">
              <div className="px-3.5 py-2 bg-[#14141a] border-b border-white/10 text-[11px] font-mono text-zinc-300 truncate">
                {active.screenCaption}
              </div>
              <div className="relative aspect-[16/9]">
                <Image
                  key={active.screenshot}
                  src={active.screenshot}
                  alt={active.screenCaption}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Accessible Hairline Comparison Matrix */}
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#0e0e12]">
          <table className="w-full min-w-[640px] text-start border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-white/10 text-xs font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                <th scope="col" className="py-4 px-5 text-start font-semibold">
                  {t('tableColCompare')}
                </th>
                {(['self', 'hybrid', 'managed'] as const).map((key) => {
                  const isAct = selected === key;
                  return (
                    <th scope="col" key={key} className="py-3 px-4 text-start">
                      <button
                        type="button"
                        aria-pressed={isAct}
                        onClick={() => setSelected(key)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                          isAct
                            ? 'text-red-600 dark:text-red-400 bg-red-500/10'
                            : 'text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/5'
                        }`}
                      >
                        {modes[key].title}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80 dark:divide-white/10">
              {comparisonRows.map((row) => (
                <tr
                  key={row.label}
                  className="hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <th
                    scope="row"
                    className="py-3.5 px-5 text-start font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    {row.label}
                  </th>
                  <td
                    className={`py-3.5 px-5 ${
                      selected === 'self'
                        ? 'font-semibold text-zinc-950 dark:text-white bg-red-500/[0.04]'
                        : 'text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {row.self}
                  </td>
                  <td
                    className={`py-3.5 px-5 ${
                      selected === 'hybrid'
                        ? 'font-semibold text-zinc-950 dark:text-white bg-red-500/[0.04]'
                        : 'text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {row.hybrid}
                  </td>
                  <td
                    className={`py-3.5 px-5 ${
                      selected === 'managed'
                        ? 'font-semibold text-zinc-950 dark:text-white bg-red-500/[0.04]'
                        : 'text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {row.managed}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
