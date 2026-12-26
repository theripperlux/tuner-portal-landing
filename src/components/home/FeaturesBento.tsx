'use client';

import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  ArrowUpRight,
  Terminal,
  CreditCard,
  Network,
  FileCode2,
  Users,
  MessageSquare,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { SpotlightCard, MotionReveal } from '@/components/ui/DynamicPrimitives';

export function FeaturesBento() {
  const locale = useLocale();
  const isDe = locale === 'de';

  return (
    <section className="py-24 lg:py-32 bg-[#fafafa] dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400">
                05 /
              </span>
              <span className="h-px w-8 bg-zinc-300 dark:bg-white/20" />
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                {isDe ? 'Systemmodule & Integrationen' : 'Platform Capabilities & Integrations'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.05]">
              {isDe
                ? 'Gebaut für echte Calibration-Workflows.'
                : 'Engineered for Real Calibration Workflows.'}
            </h2>
          </div>
          <Link
            href="/features"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-sm font-semibold text-zinc-950 dark:text-white hover:border-red-500/40 transition-colors shrink-0"
          >
            {isDe ? 'Alle Funktionen ansehen' : 'Explore All Features'}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Asymmetric 12-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* ROW 1: 7 cols (WinOLS LUA) + 5 cols (Payments & Invoicing) */}
          <MotionReveal className="lg:col-span-7">
            <SpotlightCard className="h-full rounded-3xl overflow-hidden bg-white dark:bg-[#0b0b0f] text-zinc-950 dark:text-white border border-zinc-800 dark:border-white/10 flex flex-col justify-between group">
              <div className="p-7 sm:p-8 pb-5 relative z-10">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-red-600 dark:text-red-400 font-semibold">
                    <Terminal className="w-3.5 h-3.5" />
                    WinOLS Automation & LUA
                  </span>
                  <Link
                    href="/winols-automation"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    {isDe ? 'Details' : 'Learn more'}
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-2.5">
                  {isDe
                    ? 'Lokales WinOLS automatisch gesteuert – ohne LUA-Frust.'
                    : 'Local WinOLS Driven Automatically — Zero Manual LUA.'}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
                  {isDe
                    ? 'Der TunerPortal Interceptor prüft Aufträge, gleicht deine lokalen .ols-Projekte ab, exportiert fertige .bin-Dateien und liefert sie automatisch zurück – inklusive 2-Minuten-Timeout & Ticket-Fallback.'
                    : 'The TunerPortal Interceptor polls incoming jobs, matches your local .ols database by similarity threshold, exports .bin files, and uploads them automatically with 2-minute timeout protection.'}
                </p>
              </div>
              <div className="px-6 sm:px-8 pt-2">
                <div className="rounded-t-2xl overflow-hidden border-x border-t border-zinc-200 dark:border-white/15 bg-white dark:bg-black shadow-2xl translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
                  <Image
                    src="/screenshots/interceptor/dashbord.png"
                    alt="TunerPortal WinOLS Interceptor Live Dashboard"
                    width={1200}
                    height={680}
                    className="w-full h-auto block"
                  />
                </div>
              </div>
            </SpotlightCard>
          </MotionReveal>

          <MotionReveal delay={80} className="lg:col-span-5">
            <SpotlightCard className="h-full rounded-3xl overflow-hidden bg-white dark:bg-[#121217] border border-zinc-200 dark:border-white/10 flex flex-col justify-between group">
              <div className="p-7 sm:p-8 pb-5 relative z-10">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
                    <CreditCard className="w-3.5 h-3.5 text-red-600" />
                    Stripe · PayPal · Mollie
                  </span>
                  <Link
                    href="/payment-integration"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-red-600 transition-colors"
                  >
                    {isDe ? 'Details' : 'Explore'}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mb-2.5">
                  {isDe
                    ? '100 % direkte Zahlungen, PDF- & E-Rechnungen.'
                    : '100% Direct Payouts, PDF & E-Invoices.'}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {isDe
                    ? 'Hinterlege deine eigenen Merchant-Keys. Kunden kaufen Credits direkt bei dir – inklusive EU-USt-IdNr.-Prüfung, automatischer Rechnung mit deinem Logo und E-Rechnung nach EN 16931 (ZUGFeRD / XRechnung) auf Knopfdruck.'
                    : 'Plug in your own Stripe, PayPal, or Mollie keys. Customers pay you directly with automated EU VAT validation, branded PDF invoicing, and one-switch EN 16931 e-invoicing (ZUGFeRD / XRechnung).'}
                </p>
              </div>
              <div className="px-6 sm:px-7 pt-2">
                <div className="rounded-t-2xl overflow-hidden border-x border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-lg translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
                  <Image
                    src="/screenshots/admin-invoice.png"
                    alt="Automated invoicing and payment history in TunerPortal"
                    width={900}
                    height={540}
                    className="w-full h-auto block"
                  />
                </div>
              </div>
            </SpotlightCard>
          </MotionReveal>

          {/* ROW 2: 5 cols (EVC Reseller) + 7 cols (ECU File Upload & AI Detection) */}
          <MotionReveal className="lg:col-span-5">
            <SpotlightCard className="h-full rounded-3xl overflow-hidden bg-white dark:bg-[#121217] border border-zinc-200 dark:border-white/10 flex flex-col justify-between group">
              <div className="p-7 sm:p-8 pb-5 relative z-10">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
                    <Network className="w-3.5 h-3.5 text-red-600" />
                    EVC Reseller API
                  </span>
                  <Link
                    href="/evc-reseller-portal"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-red-600 transition-colors"
                  >
                    {isDe ? 'Details' : 'Explore'}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mb-2.5">
                  {isDe
                    ? 'EVC-Pakete direkt im eigenen Portal-Shop verkaufen.'
                    : 'Sell EVC Packages Inside Your Branded Portal.'}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {isDe
                    ? 'Verbinde deinen bestehenden EVC-Reseller-Account per API für automatische EVC-Credit-Gutschriften – sauber getrennt von WinOLS LUA.'
                    : 'Connect your existing EVC Reseller API credentials so clients buy EVC credit packs with automated delivery directly into their EVC accounts.'}
                </p>
              </div>
              <div className="px-6 sm:px-7 pt-2">
                <div className="rounded-t-2xl overflow-hidden border-x border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-lg translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
                  <Image
                    src="/images/setup-guide/settings_evc.png"
                    alt="EVC Reseller API settings in TunerPortal"
                    width={900}
                    height={540}
                    className="w-full h-auto block"
                  />
                </div>
              </div>
            </SpotlightCard>
          </MotionReveal>

          <MotionReveal delay={80} className="lg:col-span-7">
            <SpotlightCard className="h-full rounded-3xl overflow-hidden bg-white dark:bg-[#121217] border border-zinc-200 dark:border-white/10 flex flex-col justify-between group">
              <div className="p-7 sm:p-8 pb-5 relative z-10">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
                    <FileCode2 className="w-3.5 h-3.5 text-red-600" />
                    {isDe ? 'ECU-Upload & KI-Analyse' : 'ECU File Upload & AI Analysis'}
                  </span>
                  <Link
                    href="/ecu-file-service"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-red-600 transition-colors"
                  >
                    {isDe ? 'Workflow ansehen' : 'Explore workflow'}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white mb-2.5">
                  {isDe
                    ? 'Automatische Fahrzeug- & ECU-Erkennung mit sauberem Ticket-Fallback.'
                    : 'Automatic Vehicle & ECU Detection With Clean Human Handoff.'}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
                  {isDe
                    ? 'Geführter Upload, Standalone-DTC-Remover, Live-Preisberechnung und automatischer Abgleich vorhandener Lösungen. Unbekannte Steuergeräte landen strukturiert bei deinem Team.'
                    : 'Guided drag-and-drop upload, standalone DTC remover, transparent live pricing, and instant matching against your library — with structured technician fallback for unknown ECUs.'}
                </p>
              </div>
              <div className="px-6 sm:px-8 pt-2">
                <div className="rounded-t-2xl overflow-hidden border-x border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-lg translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
                  <Image
                    src="/screenshots/customer-new-file.png"
                    alt="Guided ECU upload wizard in TunerPortal Customer Portal"
                    width={1200}
                    height={680}
                    className="w-full h-auto block"
                  />
                </div>
              </div>
            </SpotlightCard>
          </MotionReveal>

          {/* ROW 3: 3 Compact Precision Tiles (Resellers / Support / Admin) */}
          {[
            {
              icon: Users,
              tag: isDe ? 'Händlernetzwerke' : 'Reseller Networks',
              title: isDe ? 'Reseller, Preisgruppen & Slave-Tools' : 'Dealers, Price Tiers & Slave Tools',
              desc: isDe
                ? 'Individuelle Händlerpreise, Rabatte und Slave-Workflows für AutoTuner, Alientech KESS3, Magicmotorsport Flex & bFlash.'
                : 'Custom dealer pricing groups, volume discounts, and slave tool workflows for AutoTuner, Alientech KESS3, Magicmotorsport Flex & bFlash.',
              href: '/reseller-management',
            },
            {
              icon: MessageSquare,
              tag: isDe ? 'Kommunikation' : 'Communication',
              title: isDe ? 'Datei-Chat, Tickets & KI-Assistent' : 'Per-File Chat, Tickets & AI Assistant',
              desc: isDe
                ? 'Jede Rückfrage samt Dateianhang direkt am Auftrag statt verstreuter WhatsApp-Chats – inkl. KI-Vorqualifizierung.'
                : 'Keep technical notes and file revisions tied directly to each order with built-in tickets and AI assistant handoff.',
              href: '/ai-tuning-portal',
            },
            {
              icon: Shield,
              tag: isDe ? 'Steuerung & Global' : 'Control & Global',
              title: isDe ? 'Team-Rollen, 12 Sprachen & EU-Hosting' : 'Team Roles, 12 Languages & EU Cloud',
              desc: isDe
                ? 'Sub-Admins mit feinen Rechten, eigener SMTP-Versand, 12 Sprachen (inkl. Arabisch RTL) und DSGVO-konformes EU-Hosting.'
                : 'Granular staff permissions, custom SMTP, 12 built-in languages including Arabic RTL, and GDPR-compliant EU hosting.',
              href: '/admin-dashboard',
            },
          ].map((tile, idx) => {
            const Icon = tile.icon;
            return (
              <MotionReveal key={tile.href} delay={idx * 70} className="lg:col-span-4">
                <Link href={tile.href as any} className="block h-full group">
                  <SpotlightCard className="h-full p-7 rounded-3xl bg-white dark:bg-[#121217] border border-zinc-200 dark:border-white/10 hover:border-red-500/40 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          <Icon className="w-4 h-4 text-red-600" />
                          {tile.tag}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-zinc-600 dark:text-zinc-400 group-hover:text-red-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-2.5">
                        {tile.title}
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {tile.desc}
                      </p>
                    </div>
                  </SpotlightCard>
                </Link>
              </MotionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
