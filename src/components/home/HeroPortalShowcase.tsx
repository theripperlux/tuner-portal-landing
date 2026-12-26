'use client';

import { useState, useRef } from 'react';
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
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { trackEvent } from '@/lib/analytics';

type PortalView = 'admin' | 'customer';

interface ScreenItem {
  id: string;
  labelEn: string;
  labelDe: string;
  path: string;
  src: string;
  altEn: string;
  altDe: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_SCREENS: ScreenItem[] = [
  {
    id: 'fileservice',
    labelEn: 'File Queue',
    labelDe: 'Aufträge',
    path: '/file-services',
    src: '/screenshots/admin-file-services.png',
    altEn: 'TunerPortal Admin Dashboard live ECU file service queue',
    altDe: 'TunerPortal Admin-Dashboard mit Live-ECU-Fileservice-Warteschlange',
    icon: FileCode2,
  },
  {
    id: 'customers',
    labelEn: 'Customers',
    labelDe: 'Kunden & Händler',
    path: '/customers',
    src: '/screenshots/admin-customers.png',
    altEn: 'TunerPortal Admin Dashboard customer and reseller CRM',
    altDe: 'TunerPortal Admin-Dashboard Kunden- und Händlerverwaltung',
    icon: Users,
  },
  {
    id: 'invoices',
    labelEn: 'Invoices',
    labelDe: 'Rechnungen',
    path: '/invoices',
    src: '/screenshots/admin-invoice.png',
    altEn: 'TunerPortal Admin Dashboard automated PDF invoicing',
    altDe: 'TunerPortal Admin-Dashboard automatisierte PDF-Rechnungen',
    icon: Receipt,
  },
];

const CUSTOMER_SCREENS: ScreenItem[] = [
  {
    id: 'dashboard',
    labelEn: 'Portal Overview',
    labelDe: 'Kunden-Dashboard',
    path: '/dashboard',
    src: '/screenshots/customer-dashboard.png',
    altEn: 'TunerPortal Customer Portal dashboard overview',
    altDe: 'TunerPortal Kundenportal-Übersicht',
    icon: LayoutDashboard,
  },
  {
    id: 'upload',
    labelEn: 'ECU Upload',
    labelDe: 'ECU-Upload',
    path: '/upload',
    src: '/screenshots/customer-new-file.png',
    altEn: 'TunerPortal Customer Portal ECU upload wizard',
    altDe: 'TunerPortal Kundenportal ECU-Upload-Assistent',
    icon: UploadCloud,
  },
];

export function HeroPortalShowcase({ variant = 'hero' }: { variant?: 'hero' | 'standalone' }) {
  const locale = useLocale();
  const isDe = locale === 'de';
  const [view, setView] = useState<PortalView>('admin');
  const [screenIdx, setScreenIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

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
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-py * 5).toFixed(2)), ry: Number((px * 6).toFixed(2)) });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const isDarkSurface = variant === 'hero';

  return (
    <div className="w-full">
      {/* Top Control Strip: Sliding Pill Switcher + View Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div
          role="tablist"
          aria-label="Portal view switcher"
          className={`relative inline-grid grid-cols-2 p-1 rounded-xl border ${
            isDarkSurface
              ? 'bg-white/[0.04] border-white/10'
              : 'bg-zinc-200/80 dark:bg-white/5 border-zinc-300/70 dark:border-white/10'
          }`}
        >
          {/* Animated sliding background pill */}
          <span
            aria-hidden="true"
            className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isDarkSurface
                ? 'bg-white shadow-md'
                : 'bg-white dark:bg-zinc-900 shadow-sm'
            } ${view === 'customer' ? 'translate-x-full' : 'translate-x-0'}`}
          />
          <button
            type="button"
            role="tab"
            aria-selected={view === 'admin'}
            onClick={() => switchView('admin')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              view === 'admin'
                ? 'text-zinc-950 dark:text-zinc-950'
                : isDarkSurface
                  ? 'text-zinc-400 hover:text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-red-600" />
            <span>Admin</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'customer'}
            onClick={() => switchView('customer')}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              view === 'customer'
                ? 'text-zinc-950 dark:text-zinc-950'
                : isDarkSurface
                  ? 'text-zinc-400 hover:text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isDe ? 'Kunde' : 'Customer'}</span>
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
                onClick={() => setScreenIdx(idx)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
                  active
                    ? 'bg-red-600 text-white border-red-500 shadow-sm shadow-red-600/30'
                    : isDarkSurface
                      ? 'bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white hover:border-white/25'
                      : 'bg-white dark:bg-white/5 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/10 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3" />
                {isDe ? s.labelDe : s.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Layered Interactive Deck */}
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{ perspective: '1400px' }}
        className="relative pt-2 pb-10 sm:pb-12"
      >
        {/* Main Active Window with Smooth 3D Tilt */}
        <div
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative z-20 rounded-2xl overflow-hidden border border-white/15 bg-[#0e0e12] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)]"
        >
          {/* Precision Browser Bar */}
          <div className="h-9 px-3.5 bg-[#141419] border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
            </div>
            <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-md bg-black/50 border border-white/10 text-[11px] font-mono text-zinc-300 truncate max-w-[260px] sm:max-w-sm">
              <Lock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
              <span className="truncate">
                https://{activeHost}
                {activeScreen.path}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE UI
            </span>
          </div>

          <div className="relative bg-[#0b0b0e]">
            <Image
              key={activeScreen.src}
              src={activeScreen.src}
              alt={isDe ? activeScreen.altDe : activeScreen.altEn}
              width={1920}
              height={1080}
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="w-full h-auto block transition-opacity duration-300"
              priority={variant === 'hero' && view === 'admin' && screenIdx === 0}
            />
          </div>
        </div>

        {/* Clickable Floating Secondary Layer Card (Peeking Bottom-Right — Click to Swap!) */}
        <button
          type="button"
          onClick={() => switchView(view === 'admin' ? 'customer' : 'admin')}
          className="group hidden sm:flex items-center gap-3 absolute -bottom-1 end-3 z-30 p-2 pe-3.5 rounded-xl bg-[#141419]/95 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/70 hover:border-red-500/60 hover:-translate-y-1 transition-all duration-300 text-start"
        >
          <div className="relative w-24 h-14 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-black">
            <Image
              src={secondaryScreen.src}
              alt={isDe ? secondaryScreen.altDe : secondaryScreen.altEn}
              fill
              sizes="96px"
              className="object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all"
            />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1">
              <span>{isDe ? 'Wechseln zu' : 'Switch to'}</span>
              <ArrowUpRight className="w-3 h-3 text-red-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </p>
            <p className="text-xs font-semibold text-white mt-0.5">
              {view === 'admin'
                ? isDe
                  ? 'Kundenportal'
                  : 'Customer Portal'
                : isDe
                  ? 'Admin-Dashboard'
                  : 'Admin Dashboard'}
            </p>
          <p className="font-mono text-[10px] text-zinc-400">{secondaryHost}</p>
          </div>
        </button>
      </div>

      {/* Live Customer Test Portal Quick Pill */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <a
          href="https://portal.ecufile.eu"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-mono text-[11px] text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {isDe
            ? 'Userbereich live testen: portal.ecufile.eu'
            : 'Test live user area: portal.ecufile.eu'}
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
        <a
          href="https://www.ecufile.eu"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[11px] text-zinc-400 hover:text-white transition-colors"
        >
          {isDe ? 'Beispiel-Landingpage: www.ecufile.eu ↗' : 'Example site: www.ecufile.eu ↗'}
        </a>
      </div>
    </div>
  );
}
