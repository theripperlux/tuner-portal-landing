'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  Lock,
  Shield,
  UserCheck,
  FileCode2,
  Users,
  Receipt,
  UploadCloud,
  LayoutDashboard,
  ArrowUpRight,
  SlidersHorizontal,
  ShoppingBag,
  MessageSquare,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { trackEvent } from '@/lib/analytics';

type PortalView = 'admin' | 'customer';

interface ScreenItem {
  id: string;
  labelKey:
    | 'screenFileQueue'
    | 'screenWorkflow'
    | 'screenCustomers'
    | 'screenInvoices'
    | 'screenOverview'
    | 'screenUpload'
    | 'screenShop'
    | 'screenChat';
  path: string;
  src: string;
  altEn: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_SCREENS: ScreenItem[] = [
  {
    id: 'fileservice',
    labelKey: 'screenFileQueue',
    path: '/file-services',
    src: '/screenshots/admin-file-services.png',
    altEn: 'TunerPortal Admin Dashboard ECU file service queue with synthetic demo data',
    icon: FileCode2,
  },
  {
    id: 'workflow',
    labelKey: 'screenWorkflow',
    path: '/workflow',
    src: '/screenshots/Workflow_dark.png',
    altEn: 'TunerPortal Workflow settings for Auto-Managed, DTC, CVN and WinOLS LUA',
    icon: SlidersHorizontal,
  },
  {
    id: 'customers',
    labelKey: 'screenCustomers',
    path: '/customers',
    src: '/screenshots/admin-customers.png',
    altEn: 'TunerPortal Admin Dashboard customer and dealer CRM with synthetic demo data',
    icon: Users,
  },
  {
    id: 'invoices',
    labelKey: 'screenInvoices',
    path: '/invoices',
    src: '/screenshots/admin-invoice.png',
    altEn: 'TunerPortal Admin Dashboard automated PDF and e-invoicing with demo data',
    icon: Receipt,
  },
];

const CUSTOMER_SCREENS: ScreenItem[] = [
  {
    id: 'dashboard',
    labelKey: 'screenOverview',
    path: '/dashboard',
    src: '/screenshots/customer-dashboard.png',
    altEn: 'TunerPortal Customer Portal dashboard overview with synthetic demo data',
    icon: LayoutDashboard,
  },
  {
    id: 'upload',
    labelKey: 'screenUpload',
    path: '/upload',
    src: '/screenshots/customer-new-file.png',
    altEn: 'TunerPortal Customer Portal guided ECU upload wizard',
    icon: UploadCloud,
  },
  {
    id: 'shop',
    labelKey: 'screenShop',
    path: '/shop',
    src: '/screenshots/customer-credit-shop.png',
    altEn: 'TunerPortal Customer Portal integrated online shop and credit packs',
    icon: ShoppingBag,
  },
  {
    id: 'chat',
    labelKey: 'screenChat',
    path: '/file-chat',
    src: '/screenshots/customer-file-chat.png',
    altEn: 'TunerPortal Customer Portal per-file chat with synthetic demo conversation',
    icon: MessageSquare,
  },
];

export function HeroPortalShowcase({ variant = 'hero' }: { variant?: 'hero' | 'standalone' }) {
  const locale = useLocale();
  const t = useTranslations('HomeV2.showcase');
  const [view, setView] = useState<PortalView>('admin');
  const [screenIdx, setScreenIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const screens = view === 'admin' ? ADMIN_SCREENS : CUSTOMER_SCREENS;
  const activeScreen = screens[screenIdx] || screens[0];
  const secondaryScreen = view === 'admin' ? CUSTOMER_SCREENS[0] : ADMIN_SCREENS[0];
  const activeHost = view === 'admin' ? 'admin.yourname.com' : 'portal.yourname.com';
  const secondaryHost = view === 'admin' ? 'portal.yourname.com' : 'admin.yourname.com';

  const switchView = (next: PortalView) => {
    setView(next);
    setScreenIdx(0);
    trackEvent('demo_open', { locale, view_mode: next, location: 'hero_showcase' });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-py * 4.5).toFixed(2)), ry: Number((px * 5.5).toFixed(2)) });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div className="w-full">
      {/* Top Control Strip: Sliding Pill Switcher + View Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div
          role="tablist"
          aria-label="Portal view switcher"
          className="relative inline-grid grid-cols-2 p-1 rounded-xl border bg-zinc-200/80 dark:bg-white/[0.04] border-zinc-300/70 dark:border-white/10"
        >
          {/* Animated sliding background pill (RTL-safe) */}
          <span
            aria-hidden="true"
            className={`absolute top-1 bottom-1 start-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm dark:shadow-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              view === 'customer' ? 'translate-x-full rtl:-translate-x-full' : 'translate-x-0'
            }`}
          />
          <button
            id="hero-tab-admin"
            type="button"
            role="tab"
            aria-selected={view === 'admin'}
            aria-controls="hero-portal-panel"
            onClick={() => switchView('admin')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
              view === 'admin'
                ? 'text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-red-600" />
            <span>{t('tabAdmin')}</span>
          </button>
          <button
            id="hero-tab-customer"
            type="button"
            role="tab"
            aria-selected={view === 'customer'}
            aria-controls="hero-portal-panel"
            onClick={() => switchView('customer')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
              view === 'customer'
                ? 'text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t('tabCustomer')}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {screens.map((s, idx) => {
            const Icon = s.icon;
            const active = idx === screenIdx;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => setScreenIdx(idx)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  active
                    ? 'bg-red-600 text-white border-red-500 shadow-sm shadow-red-600/30'
                    : 'bg-white dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/15 hover:text-zinc-950 dark:hover:text-white dark:hover:border-white/30'
                }`}
              >
                <Icon className="w-3 h-3" />
                {t(s.labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Layered Interactive Deck */}
      <div
        id="hero-portal-panel"
        role="tabpanel"
        aria-labelledby={view === 'admin' ? 'hero-tab-admin' : 'hero-tab-customer'}
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{ perspective: '1400px' }}
        className="relative pt-2 pb-10 sm:pb-12"
      >
        {/* Main Active Window with Smooth 3D Tilt */}
        <div
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                }
          }
          className="relative z-20 rounded-2xl overflow-hidden border border-zinc-300/80 dark:border-white/15 bg-[#0e0e12] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.65)] dark:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)]"
        >
          {/* Precision Browser Bar */}
          <div className="h-9 px-3.5 bg-[#141419] border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
            </div>
            <div
              dir="ltr"
              className="flex items-center gap-1.5 px-3 py-0.5 rounded-md bg-black/50 border border-white/10 text-[11px] font-mono text-zinc-300 truncate max-w-[220px] sm:max-w-xs"
            >
              <Lock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
              <span className="truncate">
                https://{activeHost}
                {activeScreen.path}
              </span>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono uppercase tracking-wider text-zinc-200 shrink-0 whitespace-nowrap">
              {t('demoBadge')}
            </span>
          </div>

          <div className="relative bg-[#0b0b0e] aspect-[16/10]">
            <Image
              key={activeScreen.src}
              src={activeScreen.src}
              alt={`${t(activeScreen.labelKey)} — ${activeScreen.altEn}`}
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover object-top transition-opacity duration-300"
              priority={variant === 'hero' && view === 'admin' && screenIdx === 0}
            />
          </div>
        </div>

        {/* Clickable Floating Secondary Layer Card (Peeking Bottom-End — Click to Swap!) */}
        <button
          type="button"
          onClick={() => switchView(view === 'admin' ? 'customer' : 'admin')}
          className="group hidden sm:flex items-center gap-3 absolute -bottom-1 end-3 z-30 p-2 pe-3.5 rounded-xl bg-[#141419]/95 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/70 hover:border-red-500/60 hover:-translate-y-1 transition-all duration-300 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <div className="relative w-24 h-14 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-black">
            <Image
              src={secondaryScreen.src}
              alt={secondaryScreen.altEn}
              fill
              sizes="96px"
              className="object-cover object-top opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all"
            />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-300 flex items-center gap-1">
              <span>{t('switchTo')}</span>
              <ArrowUpRight className="w-3 h-3 text-red-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </p>
            <p className="text-xs font-semibold text-white mt-0.5">
              {view === 'admin' ? t('customerPortal') : t('adminPortal')}
            </p>
            <p dir="ltr" className="font-mono text-[10px] text-zinc-300">
              {secondaryHost}
            </p>
          </div>
        </button>
      </div>

      {/* Honest Demo-Data Footnote + Live Interactive Test Portal Link */}
      <div className="mt-2 space-y-1.5 px-1 text-xs">
        <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
          {t('demoFootnote')}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a
            href="https://portal.ecufile.eu"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-[11px] text-emerald-700 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {t('testLiveArea')}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://www.ecufile.eu"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white transition-colors"
          >
            {t('exampleSite')} ↗
          </a>
        </div>
      </div>
    </div>
  );
}
