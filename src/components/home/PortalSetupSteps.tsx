'use client';

import { useState } from 'react';
import { Link } from '@/i18n/routing';
import {
  CheckCircle2,
  ArrowRight,
  Clock,
  Shield,
  UserCheck,
  Globe,
  Lock,
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { trackEvent } from '@/lib/analytics';

export function PortalSetupSteps() {
  const locale = useLocale();
  const isDe = locale === 'de';
  const [activeStep, setActiveStep] = useState<number>(2);
  const [activeBranch, setActiveBranch] = useState<'customer' | 'admin'>('customer');

  const steps = [
    {
      num: '01',
      title: isDe ? 'Kostenloses Konto erstellen' : 'Create Your Free Account',
      short: isDe ? '0 € Setup · Keine Programmierung' : '€0 setup · No coding',
      desc: isDe
        ? 'Registriere dich kostenlos auf TunerPortal.com, hinterlege deine Firmeninformationen und starte sofort den geführten Einrichtungsassistenten – ohne Einrichtungsgebühr.'
        : 'Sign up free on TunerPortal.com, enter your business details, and launch the guided setup assistant — with zero setup fees and zero coding required.',
    },
    {
      num: '02',
      title: isDe ? 'Eigene Domain vorbereiten' : 'Prepare Your Own Domain',
      short: 'www.yourname.com',
      desc: isDe
        ? 'Nutze deine bestehende Firmendomain (z. B. www.yourname.com) bei deinem Domainanbieter (Cloudflare, IONOS, Hetzner, GoDaddy, STRATO u. a.). Deine Hauptwebsite bleibt komplett unverändert.'
        : 'Use your existing company domain (e.g. www.yourname.com) at any registrar (Cloudflare, GoDaddy, IONOS, Hetzner, Namecheap, OVHcloud). Your main site remains untouched.',
    },
    {
      num: '03',
      title: isDe ? 'Zwei Subdomains anlegen' : 'Create Your Two Subdomains',
      short: 'portal. & admin.',
      desc: isDe
        ? 'Trenne Kundenbetrieb und interne Steuerung sauber über zwei Subdomains: portal.yourname.com für deine Kunden und admin.yourname.com für dein Team.'
        : 'Separate client operations from internal controls with two clean subdomains: portal.yourname.com for customers and admin.yourname.com for your team.',
    },
    {
      num: '04',
      title: isDe ? 'DNS verbinden, gestalten & live gehen' : 'Connect DNS, Brand & Launch',
      short: isDe ? 'CNAME · Auto-SSL · Go Live' : 'CNAME · Auto-SSL · Go Live',
      desc: isDe
        ? 'Direkt nach der Anmeldung erhältst du in deinem geschützten Dashboard deine persönlichen DNS-Einträge (inkl. Schritt-für-Schritt-Anleitung für über 40 Hoster). Nach der Verifizierung wird HTTPS/SSL automatisch aktiviert.'
        : 'Right after signing in, your private dashboard shows your personal DNS records (with step-by-step guides for 40+ registrars). Once verified, HTTPS/SSL activates automatically.',
    },
  ];

  const customerCapabilities = isDe
    ? [
        'Registrieren & anmelden',
        'ECU-Dateien hochladen',
        'Leistungen & DTC auswählen',
        'Credits kaufen & zahlen',
        'Bestellungen verfolgen',
        'PDF-Rechnungen laden',
        'Support & Datei-Chat',
        'Fertige Files laden',
      ]
    : [
        'Register & sign in',
        'Upload ECU files',
        'Select services & DTCs',
        'Purchase credits online',
        'Track live order status',
        'Download PDF invoices',
        'Open file chat & tickets',
        'Download tuned files',
      ];

  const adminCapabilities = isDe
    ? [
        'Kunden & Gruppen steuern',
        'Händler & Reseller pflegen',
        'Aufträge & Files bearbeiten',
        'Eigene Preise festlegen',
        'Credits & Rechnungen',
        'Stripe / PayPal / Mollie',
        'WinOLS LUA & EVC',
        'Statistiken & Branding',
      ]
    : [
        'Manage customers & tiers',
        'Manage reseller networks',
        'Process files & orders',
        'Configure custom prices',
        'Manage credits & billing',
        'Stripe / PayPal / Mollie',
        'WinOLS LUA & EVC API',
        'Analytics & white label',
      ];

  return (
    <section
      id="how-it-works"
      className="py-24 lg:py-32 bg-[#fafafa] dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400">
                02 /
              </span>
              <span className="h-px w-8 bg-zinc-300 dark:bg-white/20" />
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                {isDe ? 'Architektur & Einrichtung' : 'Architecture & Launch'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.05]">
              {isDe
                ? 'Dein eigenes Tuning-Portal in 4 klaren Schritten.'
                : 'Your Own Tuning Portal in 4 Simple Steps.'}
            </h2>
          </div>
          <div className="lg:col-span-5 lg:text-end">
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md lg:ms-auto">
              {isDe
                ? 'Keine Programmierung, keine Setup-Gebühr. Wähle einen Schritt, um die Zwei-Subdomain-Architektur im Detail zu sehen.'
                : 'No coding, no setup fees. Select any step to inspect how your two-subdomain portal architecture works.'}
            </p>
          </div>
        </div>

        {/* Interactive Cockpit Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Interactive Step Rail */}
          <div className="lg:col-span-5 space-y-2.5">
            {steps.map((s, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-start p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                    isActive
                      ? 'bg-white dark:bg-[#131318] border-zinc-900/20 dark:border-white/20 shadow-lg shadow-black/[0.04] dark:shadow-black/50'
                      : 'bg-transparent border-zinc-200/80 dark:border-white/[0.07] hover:bg-white/70 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute start-0 top-0 bottom-0 w-1 bg-red-600 transition-transform duration-300 origin-top ${
                      isActive ? 'scale-y-100' : 'scale-y-0'
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`font-mono text-xs font-bold tracking-wider ${
                        isActive ? 'text-red-600 dark:text-red-400' : 'text-zinc-400'
                      }`}
                    >
                      STEP {s.num}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">{s.short}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                    {s.title}
                  </h3>
                  <p
                    className={`text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed transition-all duration-300 ${
                      isActive ? 'mt-2 opacity-100' : 'mt-1 opacity-75 line-clamp-2'
                    }`}
                  >
                    {s.desc}
                  </p>
                </button>
              );
            })}

            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                href="/register"
                onClick={() => trackEvent('sign_up_start', { locale, location: 'setup_cockpit' })}
                className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
              >
                {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/setup-guide"
                onClick={() => trackEvent('setup_guide_view', { locale, location: 'setup_cockpit' })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-300 dark:border-white/15 text-sm font-semibold text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
              >
                {isDe ? 'Detaillierte Anleitung' : 'Full Setup Guide'}
              </Link>
            </div>
          </div>

          {/* Right Dark Precision Architecture Stage (NO raw internal DNS targets exposed publicly!) */}
          <div className="lg:col-span-7 rounded-3xl bg-[#09090d] text-white border border-zinc-800 dark:border-white/10 p-6 sm:p-8 shadow-2xl shadow-black/20 relative overflow-hidden">
            <div className="absolute inset-0 carbon-grid opacity-45 pointer-events-none" />

            <div className="relative z-10 space-y-6">
              {/* Top Domain Node + Animated Signal Flow SVG */}
              <div className="flex flex-col items-center">
                <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-white text-zinc-950 shadow-lg">
                  <Globe className="w-4 h-4 text-red-600" />
                  <div className="text-start">
                    <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-500">
                      {isDe ? 'DEINE DOMAIN' : 'YOUR DOMAIN'}
                    </p>
                    <p className="font-mono text-sm font-bold leading-tight">yourname.com</p>
                  </div>
                </div>

                {/* Animated SVG Routing Lines */}
                <svg
                  viewBox="0 0 420 56"
                  fill="none"
                  className="w-full max-w-md h-14 overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d="M210 0 V24 C210 30 205 32 198 32 H108 C100 32 96 36 96 42 V56"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M210 0 V24 C210 30 215 32 222 32 H312 C320 32 324 36 324 42 V56"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M210 0 V24 C210 30 205 32 198 32 H108 C100 32 96 36 96 42 V56"
                    stroke="#10b981"
                    strokeWidth="2"
                    className="flow-dash"
                  />
                  <path
                    d="M210 0 V24 C210 30 215 32 222 32 H312 C320 32 324 36 324 42 V56"
                    stroke="#ef4444"
                    strokeWidth="2"
                    className="flow-dash"
                  />
                </svg>

                {/* Two Interactive Subdomain Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <button
                    type="button"
                    onClick={() => setActiveBranch('customer')}
                    className={`text-start p-4 rounded-2xl border transition-all ${
                      activeBranch === 'customer'
                        ? 'bg-white/[0.08] border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                        : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-400">
                        <UserCheck className="w-3.5 h-3.5" />
                        portal.yourname.com
                      </span>
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
                      {isDe ? 'Kundenportal' : 'Customer Portal'}
                    </p>
                    <ul className="grid grid-cols-2 gap-1.5 text-[11px] text-zinc-300">
                      {customerCapabilities.map((c) => (
                        <li key={c} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span className="truncate">{c}</span>
                        </li>
                      ))}
                    </ul>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveBranch('admin')}
                    className={`text-start p-4 rounded-2xl border transition-all ${
                      activeBranch === 'admin'
                        ? 'bg-white/[0.08] border-red-500/60 shadow-lg shadow-red-500/10'
                        : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-red-400">
                        <Shield className="w-3.5 h-3.5" />
                        admin.yourname.com
                      </span>
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
                      {isDe ? 'Admin-Dashboard' : 'Admin Dashboard'}
                    </p>
                    <ul className="grid grid-cols-2 gap-1.5 text-[11px] text-zinc-300">
                      {adminCapabilities.map((c) => (
                        <li key={c} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-red-400 shrink-0" />
                          <span className="truncate">{c}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                </div>
              </div>

              {/* Clean Private-Onboarding DNS Security Notice (no raw DNS targets on public page) */}
              <div className="rounded-2xl bg-black/55 border border-white/10 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-200 font-semibold">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    {isDe ? 'Geführte DNS-Verbindung nach Login' : 'Guided DNS Connection After Sign-In'}
                  </span>
                  <span className="font-mono text-[10px] text-emerald-400">AUTO HTTPS / SSL</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {isDe
                    ? 'Deine individuellen CNAME-Einträge für portal.yourname.com und admin.yourname.com (inkl. fertiger Anleitungen für über 40 Domain-Anbieter wie IONOS, Cloudflare, Hetzner, STRATO & GoDaddy) erhältst du direkt nach der kostenlosen Registrierung in deinem persönlichen Dashboard.'
                    : 'Your personal CNAME records for portal.yourname.com and admin.yourname.com — along with step-by-step instructions for 40+ registrars (Cloudflare, GoDaddy, IONOS, Hetzner, Namecheap, OVHcloud) — are provided securely inside your dashboard right after free registration.'}
                </p>
              </div>

              {/* Honest Propagation & Closing Message */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-xs text-zinc-400">
                <p className="flex items-start gap-2 leading-relaxed">
                  <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                  <span>
                    {isDe
                      ? 'DNS-Änderungen können je nach Anbieter einige Minuten bis mehrere Stunden dauern.'
                      : 'DNS propagation depends on your registrar and can take minutes to several hours.'}
                  </span>
                </p>
                <span className="font-semibold text-white shrink-0">
                  {isDe ? 'Bereit für Kunden weltweit.' : 'Ready for customers worldwide.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
