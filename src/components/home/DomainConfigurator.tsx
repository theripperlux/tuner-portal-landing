'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  Globe,
  Lock,
  Upload,
  RotateCcw,
  ArrowRight,
  MessageCircle,
  BookOpen,
  Shield,
  UserCheck,
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { getWhatsAppUrl } from '@/config/site';
import { trackEvent } from '@/lib/analytics';

const PRESET_COLORS = [
  { name: 'Crimson', hex: '#dc2626' },
  { name: 'Graphite', hex: '#27272a' },
  { name: 'Cobalt', hex: '#2563eb' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Amber', hex: '#d97706' },
];

function sanitizeDomain(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .replace(/[^a-z0-9.-]/g, '');
  return cleaned || 'yourname.com';
}

export function DomainConfigurator() {
  const locale = useLocale();
  const isDe = locale === 'de';

  const [domainInput, setDomainInput] = useState(isDe ? 'yourname.de' : 'yourname.com');
  const [accent, setAccent] = useState('#dc2626');
  const [previewMode, setPreviewMode] = useState<'customer' | 'admin'>('customer');
  const [localLogoUrl, setLocalLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localLogoUrl) URL.revokeObjectURL(localLogoUrl);
    };
  }, [localLogoUrl]);

  const cleanDomain = sanitizeDomain(domainInput);
  const portalHost = `portal.${cleanDomain}`;
  const adminHost = `admin.${cleanDomain}`;
  const brandLabel = cleanDomain.split('.')[0]?.toUpperCase() || 'YOURNAME';

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localLogoUrl) URL.revokeObjectURL(localLogoUrl);
    setLocalLogoUrl(URL.createObjectURL(file));
  };

  const domainWhatsAppMsg = isDe
    ? 'Hallo, ich habe eine Frage zur Einrichtung meiner eigenen Domain und Subdomains für mein TunerPortal.'
    : 'Hello, I have a question about setting up my own domain and subdomains for my TunerPortal.';

  return (
    <section
      id="domain-preview"
      className="py-24 lg:py-32 bg-white dark:bg-[#060608] border-b border-zinc-200 dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Studio Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400">
                03 /
              </span>
              <span className="h-px w-8 bg-zinc-300 dark:bg-white/20" />
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                {isDe ? 'Live White-Label Studio' : 'Interactive White-Label Studio'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.06]">
              {isDe ? 'Sieh deine Marke in Echtzeit.' : 'Preview Your Brand in Real Time.'}
            </h2>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
            {isDe
              ? '100 % lokal im Browser – keine Speicherung deiner Eingabe, keine automatische DNS-Änderung.'
              : 'Computed 100% locally in your browser — never stored, no automated DNS modifications.'}
          </p>
        </div>

        {/* Sleek Horizontal Studio Control Toolbar */}
        <div className="p-3 sm:p-4 rounded-2xl bg-zinc-100/90 dark:bg-[#111116] border border-zinc-200 dark:border-white/10 mb-6 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          {/* Domain Input */}
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-zinc-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="tp-domain-input"
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder={isDe ? 'yourname.de' : 'yourname.com'}
              aria-label={isDe ? 'Deine Domain' : 'Your Domain'}
              className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-red-600/40 focus:border-red-600"
            />
          </div>

          {/* Subdomain Switcher */}
          <div className="inline-flex p-1 rounded-xl bg-zinc-200/80 dark:bg-black/50 border border-zinc-300/60 dark:border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewMode('customer')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                previewMode === 'customer'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="truncate max-w-[140px]">{portalHost}</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('admin')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                previewMode === 'admin'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-red-600" />
              <span className="truncate max-w-[140px]">{adminHost}</span>
            </button>
          </div>

          {/* Color Swatches + Local Logo */}
          <div className="flex items-center justify-between lg:justify-end gap-3 px-1">
            <div className="flex items-center gap-1.5">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setAccent(c.hex)}
                  aria-label={c.name}
                  style={{ backgroundColor: c.hex }}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    accent === c.hex
                      ? 'border-zinc-950 dark:border-white scale-110'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                aria-label="Custom brand color"
                className="w-6 h-6 rounded-full cursor-pointer bg-transparent border border-zinc-300 dark:border-white/20"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-white/5 hover:bg-zinc-50 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/10 text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer transition-colors whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                {isDe ? 'Logo testen' : 'Test Logo'}
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              {localLogoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(localLogoUrl);
                    setLocalLogoUrl(null);
                  }}
                  aria-label="Reset logo"
                  className="p-2 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width Branded Live Viewport */}
        <div
          className="rounded-3xl overflow-hidden border border-zinc-200 dark:border-white/15 bg-[#0c0c10] shadow-2xl shadow-black/20"
          style={{ boxShadow: `0 28px 90px -30px ${accent}35` }}
        >
          {/* Browser Chrome */}
          <div className="h-11 px-4 bg-[#14141a] border-b border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
            </div>
            <div className="flex-1 max-w-lg flex items-center justify-center gap-1.5 px-4 py-1 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-zinc-200 truncate">
              <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">
                https://{previewMode === 'customer' ? portalHost : adminHost}
              </span>
            </div>
            <span
              className="hidden sm:inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider text-white font-semibold"
              style={{ backgroundColor: accent }}
            >
              WHITE LABEL
            </span>
          </div>

          {/* Branded Top App Bar Overlay + Real Product Screenshot */}
          <div className="bg-[#0e0e13] px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {localLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={localLogoUrl}
                  alt={brandLabel}
                  className="h-8 max-w-[150px] object-contain"
                />
              ) : (
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-8 h-8 rounded-lg text-white font-display font-bold text-xs flex items-center justify-center shadow-md"
                    style={{ backgroundColor: accent }}
                  >
                    {brandLabel.slice(0, 2)}
                  </span>
                  <span className="font-display font-bold text-base text-white tracking-tight">
                    {brandLabel}
                    <span className="ms-2 font-mono text-[11px] font-normal text-zinc-400">
                      {previewMode === 'customer' ? 'CUSTOMER PORTAL' : 'ADMIN CONTROL'}
                    </span>
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden md:inline-block font-mono text-[11px] text-zinc-400">
                {previewMode === 'customer' ? portalHost : adminHost}
              </span>
              <span
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors"
                style={{ backgroundColor: accent }}
              >
                {previewMode === 'customer'
                  ? isDe
                    ? '+ ECU-Datei hochladen'
                    : '+ Upload ECU File'
                  : isDe
                    ? 'Preise & Regeln'
                    : 'Pricing & Rules'}
              </span>
            </div>
          </div>

          {/* Real Product UI Backdrop */}
          <div className="relative bg-black">
            <Image
              key={previewMode}
              src={previewMode === 'customer' ? '/screenshots/customer-dashboard.png' : '/screenshots/admin-file-services.png'}
              alt={`Live white-label preview for ${previewMode === 'customer' ? portalHost : adminHost}`}
              width={1920}
              height={1080}
              sizes="(max-width: 1280px) 100vw, 1200px"
              className="w-full h-auto block opacity-95"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
              style={{
                background: `linear-gradient(to top, rgba(9,9,13,0.88), transparent)`,
              }}
            />
            <div className="absolute bottom-3 inset-x-5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300">
              <span className="font-mono">
                {isDe
                  ? `Deine Kunden sehen ausschließlich ${cleanDomain} — niemals TunerPortal.`
                  : `Your clients see only ${cleanDomain} — never TunerPortal.`}
              </span>
              <span className="font-mono text-[11px] text-emerald-400">
                HTTPS / SSL READY
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Studio Action Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              onClick={() => trackEvent('sign_up_start', { locale, location: 'domain_studio' })}
              className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
            >
              {isDe ? 'Mit dieser Domain starten' : 'Launch With Your Domain'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/setup-guide"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/15 text-sm font-semibold text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              {isDe ? 'Einrichtungsanleitung' : 'Setup Guide'}
            </Link>
          </div>
          <a
            href={getWhatsAppUrl(locale, domainWhatsAppMsg)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('whatsapp_click', { locale, location: 'domain_studio' })}
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#15803d] dark:hover:text-[#4ade80] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            {isDe ? 'Hilfe bei DNS / Domain per WhatsApp' : 'Need DNS help? Chat on WhatsApp'}
          </a>
        </div>
      </div>
    </section>
  );
}
