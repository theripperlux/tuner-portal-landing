'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Database,
  Globe,
  Headphones,
  Layers,
  MessageSquare,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  Wrench,
} from 'lucide-react';

type RoutingMode = 'self' | 'hybrid' | 'managed';
type NodeId =
  | 'portal'
  | 'tools'
  | 'core'
  | 'shop'
  | 'payments'
  | 'support'
  | 'self'
  | 'hybrid'
  | 'managed';

interface NodeMeta {
  id: NodeId;
  href: React.ComponentProps<typeof Link>['href'];
  screenshot: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const NODE_META: Record<NodeId, NodeMeta> = {
  portal: {
    id: 'portal',
    href: '/customer-portal',
    screenshot: '/screenshots/customer-dashboard.png',
    icon: Globe,
    accent: 'text-emerald-500',
  },
  tools: {
    id: 'tools',
    href: '/api-integration',
    screenshot: '/screenshots/admin-evc-credentials.png',
    icon: Wrench,
    accent: 'text-sky-500',
  },
  core: {
    id: 'core',
    href: '/admin-dashboard',
    screenshot: '/screenshots/admin-file-services.png',
    icon: Layers,
    accent: 'text-red-500',
  },
  shop: {
    id: 'shop',
    href: '/features',
    screenshot: '/screenshots/customer-credit-shop.png',
    icon: ShoppingBag,
    accent: 'text-amber-500',
  },
  payments: {
    id: 'payments',
    href: '/payment-integration',
    screenshot: '/screenshots/admin-invoice.png',
    icon: CreditCard,
    accent: 'text-emerald-500',
  },
  support: {
    id: 'support',
    href: '/ai-tuning-portal',
    screenshot: '/screenshots/admin-file-chat.png',
    icon: MessageSquare,
    accent: 'text-violet-500',
  },
  self: {
    id: 'self',
    href: '/winols-automation',
    screenshot: '/screenshots/interceptor/dashbord.png',
    icon: Database,
    accent: 'text-sky-500',
  },
  hybrid: {
    id: 'hybrid',
    href: '/tuning-file-marketplace',
    screenshot: '/screenshots/admin-file-services.png',
    icon: Store,
    accent: 'text-amber-500',
  },
  managed: {
    id: 'managed',
    href: '/auto-managed-file-service',
    screenshot: '/screenshots/Workflow_dark.png',
    icon: Headphones,
    accent: 'text-red-500',
  },
};

export function EcosystemDiagram() {
  const t = useTranslations('HomeV2.ecosystem');
  const tShowcase = useTranslations('HomeV2.showcase');
  const [routingMode, setRoutingMode] = useState<RoutingMode>('hybrid');
  const [selectedNode, setSelectedNode] = useState<NodeId>('shop');

  const activeMeta = NODE_META[selectedNode];
  const ActiveIcon = activeMeta.icon;

  const selectMode = (mode: RoutingMode) => {
    setRoutingMode(mode);
    setSelectedNode(mode);
  };

  const flowSummary =
    routingMode === 'self'
      ? t('flowSummarySelf')
      : routingMode === 'hybrid'
        ? t('flowSummaryHybrid')
        : t('flowSummaryManaged');

  const activeStrokeColor =
    routingMode === 'self' ? '#0ea5e9' : routingMode === 'hybrid' ? '#f59e0b' : '#ef4444';

  const nodeButtonClass = (id: NodeId, highlight = false) => {
    const isSelected = selectedNode === id;
    return `group w-full text-start rounded-2xl border p-4 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
      isSelected
        ? 'bg-white dark:bg-[#191922] border-red-500/80 shadow-lg shadow-red-600/10 ring-1 ring-red-500/25'
        : highlight
          ? 'bg-white/95 dark:bg-[#14141c] border-emerald-500/45 hover:border-red-500/60'
          : 'bg-white/85 dark:bg-[#111118] border-zinc-200 dark:border-white/15 hover:border-zinc-400 dark:hover:border-white/30'
    }`;
  };

  return (
    <section
      id="ecosystem"
      className="relative py-20 lg:py-28 bg-[#fafafa] dark:bg-[#07070a] border-b border-zinc-200 dark:border-white/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 carbon-grid opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-[780px] h-[300px] rounded-full bg-red-600/[0.07] blur-[120px]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header + Live Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3.5">
              <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400 shrink-0 whitespace-nowrap">
                02 /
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

          {/* Interactive Routing Mode Toggle */}
          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-red-500" />
              {t('routeLabel')}
            </span>
            <div
              role="group"
              aria-label={t('routeLabel')}
              className="inline-flex flex-wrap p-1 rounded-2xl bg-zinc-200/80 dark:bg-[#14141c] border border-zinc-300/80 dark:border-white/15 gap-1"
            >
              {(
                [
                  { id: 'self', label: t('nodeSelfTitle') },
                  { id: 'hybrid', label: t('nodeHybridTitle') },
                  { id: 'managed', label: t('nodeManagedTitle') },
                ] as const
              ).map((m) => {
                const active = routingMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectMode(m.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                      active
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
                        : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Visual Signal Flow Architecture Canvas */}
        <div className="rounded-3xl border border-zinc-200 dark:border-white/15 bg-white/90 dark:bg-[#0b0b11]/95 backdrop-blur-sm p-5 sm:p-7 lg:p-8 shadow-xl shadow-black/[0.04] dark:shadow-black/50">
          {/* Single Concise Live Flow Banner (no duplicate legend) */}
          <div className="flex items-center justify-between gap-3 pb-5 mb-6 border-b border-zinc-200 dark:border-white/10">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/15 text-xs font-medium text-zinc-900 dark:text-zinc-100">
              <span
                className="w-2 h-2 rounded-full shrink-0 animate-pulse"
                style={{ backgroundColor: activeStrokeColor }}
              />
              <span>{flowSummary}</span>
            </div>
          </div>

          {/* Connected 3-Stage Flow (Desktop horizontal with animated SVG pipes; Mobile vertical with animated arrows) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.7fr)_44px_minmax(0,4.6fr)_52px_minmax(0,3.2fr)] gap-3 lg:gap-0 items-stretch">
            {/* STAGE 1: Inbound Channels & Hardware */}
            <div className="flex flex-col justify-center gap-3">
              <div className="px-1">
                <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                  {t('layer1Title')}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNode('portal')}
                className={nodeButtonClass('portal', true)}
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <span className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4" />
                  </span>
                  <span className="font-display text-sm font-bold text-zinc-950 dark:text-white leading-tight">
                    {t('nodePortalTitle')}
                  </span>
                </div>
                <p className="text-xs font-mono text-zinc-600 dark:text-zinc-300">
                  {t('nodePortalShort')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedNode('tools')}
                className={nodeButtonClass('tools', true)}
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <span className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                    <Wrench className="w-4 h-4" />
                  </span>
                  <span className="font-display text-sm font-bold text-zinc-950 dark:text-white leading-tight">
                    {t('nodeToolsTitle')}
                  </span>
                </div>
                <p className="text-xs font-mono text-zinc-600 dark:text-zinc-300">
                  {t('nodeToolsShort')}
                </p>
              </button>
            </div>

            {/* CONNECTOR 1 -> 2 */}
            <div className="flex lg:hidden items-center justify-center py-0.5" aria-hidden="true">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-600 dark:text-emerald-400">
                <ArrowDown className="w-4 h-4" />
              </span>
            </div>
            <div className="hidden lg:flex items-center justify-center" aria-hidden="true">
              <svg
                viewBox="0 0 44 220"
                className="w-full h-56 overflow-visible rtl:-scale-x-100"
                fill="none"
              >
                <path
                  d="M 0 68 C 20 68, 22 110, 42 110"
                  stroke="currentColor"
                  className="text-zinc-300 dark:text-white/20"
                  strokeWidth="1.5"
                />
                <path
                  d="M 0 156 C 20 156, 22 110, 42 110"
                  stroke="currentColor"
                  className="text-zinc-300 dark:text-white/20"
                  strokeWidth="1.5"
                />
                <path
                  d="M 0 68 C 20 68, 22 110, 42 110"
                  stroke="#10b981"
                  strokeWidth="2.2"
                  className="flow-dash"
                />
                <path
                  d="M 0 156 C 20 156, 22 110, 42 110"
                  stroke="#0ea5e9"
                  strokeWidth="2.2"
                  className="flow-dash"
                />
                <polygon points="36,105 44,110 36,115" fill="#10b981" />
              </svg>
            </div>

            {/* STAGE 2: Your Branded White-Label Core */}
            <div className="rounded-2xl border border-red-500/30 bg-gradient-to-b from-red-500/[0.04] via-transparent to-transparent dark:from-red-500/[0.08] p-4 flex flex-col justify-center gap-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                  {t('layer2Title')}
                </h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-red-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider shrink-0 whitespace-nowrap">
                  WHITE LABEL
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedNode('core')}
                  className={nodeButtonClass('core')}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-7 h-7 rounded-lg bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                      <Layers className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-display text-sm font-bold text-zinc-950 dark:text-white leading-tight">
                      {t('nodeCoreTitle')}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-zinc-600 dark:text-zinc-300">
                    {t('nodeCoreShort')}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedNode('shop')}
                  className={nodeButtonClass('shop')}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-display text-sm font-bold text-zinc-950 dark:text-white leading-tight">
                      {t('nodeShopTitle')}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-zinc-600 dark:text-zinc-300">
                    {t('nodeShopShort')}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedNode('payments')}
                  className={nodeButtonClass('payments')}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <CreditCard className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-display text-sm font-bold text-zinc-950 dark:text-white leading-tight">
                      {t('nodePayTitle')}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-zinc-600 dark:text-zinc-300">
                    {t('nodePayShort')}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedNode('support')}
                  className={nodeButtonClass('support')}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-7 h-7 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-display text-sm font-bold text-zinc-950 dark:text-white leading-tight">
                      {t('nodeSupportTitle')}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-zinc-600 dark:text-zinc-300">
                    {t('nodeSupportShort')}
                  </p>
                </button>
              </div>
            </div>

            {/* CONNECTOR 2 -> 3 (Dynamic 3-Way Switchable Router) */}
            <div className="flex lg:hidden items-center justify-center py-0.5" aria-hidden="true">
              <span
                className="inline-flex items-center justify-center w-7 h-7 rounded-full border"
                style={{
                  borderColor: `${activeStrokeColor}66`,
                  backgroundColor: `${activeStrokeColor}1a`,
                  color: activeStrokeColor,
                }}
              >
                <ArrowDown className="w-4 h-4" />
              </span>
            </div>
            <div className="hidden lg:flex items-center justify-center" aria-hidden="true">
              <svg
                viewBox="0 0 52 240"
                className="w-full h-60 overflow-visible rtl:-scale-x-100"
                fill="none"
              >
                {/* Base muted tracks */}
                <path
                  d="M 0 120 C 24 120, 26 52, 50 52"
                  stroke="currentColor"
                  className="text-zinc-300 dark:text-white/15"
                  strokeWidth="1.5"
                />
                <path
                  d="M 0 120 H 50"
                  stroke="currentColor"
                  className="text-zinc-300 dark:text-white/15"
                  strokeWidth="1.5"
                />
                <path
                  d="M 0 120 C 24 120, 26 196, 50 196"
                  stroke="currentColor"
                  className="text-zinc-300 dark:text-white/15"
                  strokeWidth="1.5"
                />

                {/* Animated active branch */}
                {routingMode === 'self' && (
                  <>
                    <path
                      d="M 0 120 C 24 120, 26 52, 50 52"
                      stroke="#0ea5e9"
                      strokeWidth="2.5"
                      className="flow-dash"
                    />
                    <polygon points="44,47 52,52 44,57" fill="#0ea5e9" />
                  </>
                )}
                {routingMode === 'hybrid' && (
                  <>
                    <path
                      d="M 0 120 C 24 120, 26 52, 50 52"
                      stroke="#0ea5e9"
                      strokeWidth="1.8"
                      opacity="0.55"
                      className="flow-dash"
                    />
                    <path
                      d="M 0 120 H 50"
                      stroke="#f59e0b"
                      strokeWidth="2.6"
                      className="flow-dash"
                    />
                    <polygon points="44,115 52,120 44,125" fill="#f59e0b" />
                  </>
                )}
                {routingMode === 'managed' && (
                  <>
                    <path
                      d="M 0 120 C 24 120, 26 196, 50 196"
                      stroke="#ef4444"
                      strokeWidth="2.5"
                      className="flow-dash"
                    />
                    <polygon points="44,191 52,196 44,201" fill="#ef4444" />
                  </>
                )}
              </svg>
            </div>

            {/* STAGE 3: Switchable Fulfillment Engine */}
            <div className="flex flex-col justify-center gap-3">
              <div className="px-1">
                <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                  {t('layer3Title')}
                </h3>
              </div>

              {(
                [
                  {
                    id: 'self' as const,
                    title: t('nodeSelfTitle'),
                    short: t('nodeSelfShort'),
                    icon: Database,
                    activeColor: 'border-sky-500/80 bg-sky-500/[0.08] dark:bg-sky-500/[0.12]',
                    dot: 'bg-sky-500',
                  },
                  {
                    id: 'hybrid' as const,
                    title: t('nodeHybridTitle'),
                    short: t('nodeHybridShort'),
                    icon: Store,
                    activeColor: 'border-amber-500/80 bg-amber-500/[0.08] dark:bg-amber-500/[0.12]',
                    dot: 'bg-amber-500',
                  },
                  {
                    id: 'managed' as const,
                    title: t('nodeManagedTitle'),
                    short: t('nodeManagedShort'),
                    icon: Headphones,
                    activeColor: 'border-red-500/80 bg-red-500/[0.08] dark:bg-red-500/[0.12]',
                    dot: 'bg-red-500',
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isRouted = routingMode === item.id;
                const isInspected = selectedNode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectMode(item.id)}
                    className={`w-full text-start rounded-2xl border p-3.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                      isRouted
                        ? `${item.activeColor} shadow-md`
                        : 'bg-white/75 dark:bg-[#111118] border-zinc-200 dark:border-white/15 opacity-80 hover:opacity-100'
                    } ${isInspected ? 'ring-1 ring-red-500/35' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-zinc-900 dark:text-white shrink-0" />
                        <span className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                          {item.title}
                        </span>
                      </div>
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          isRouted ? `${item.dot} animate-pulse` : 'bg-zinc-300 dark:bg-zinc-600'
                        }`}
                      />
                    </div>
                    <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300">
                      {item.short}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Inspector Drawer (Real Product Screenshot + 3 Crisp Bullets + Deep-Link) */}
          <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3.5">
              <div className="flex items-center gap-2">
                <ActiveIcon className={`w-4 h-4 ${activeMeta.accent}`} />
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-300">
                  {t('inspectorLabel')}
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white tracking-tight">
                {t(`details.${selectedNode}.title`)}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {t(`details.${selectedNode}.desc`)}
              </p>
              <ul className="space-y-2 pt-1">
                {(['b1', 'b2', 'b3'] as const).map((bKey) => (
                  <li
                    key={bKey}
                    className="flex items-start gap-2.5 text-sm text-zinc-800 dark:text-zinc-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{t(`details.${selectedNode}.${bKey}`)}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-1">
                <Link
                  href={activeMeta.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline"
                >
                  {t('inspectorCta')}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/15 bg-zinc-950 shadow-xl">
                <div className="h-7 px-3 bg-zinc-900 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white/20" />
                    <span className="w-2 h-2 rounded-full bg-white/20" />
                    <span className="w-2 h-2 rounded-full bg-white/20" />
                  </div>
                  <span className="font-mono text-[10px] text-zinc-300 uppercase tracking-wider">
                    {tShowcase('demoBadge')}
                  </span>
                </div>
                <div className="relative aspect-[16/10] bg-black">
                  <Image
                    key={activeMeta.screenshot}
                    src={activeMeta.screenshot}
                    alt={t(`details.${selectedNode}.title`)}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
