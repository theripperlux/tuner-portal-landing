import { getLocale } from 'next-intl/server';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  ExternalLink,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  Lock,
  MessageCircle,
} from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { SITE_CONFIG, getWhatsAppUrl } from '@/config/site';
import { buildBreadcrumbSchema, buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/case-studies/ecufile',
    title: isDe
      ? 'Mit TunerPortal gebaut: ECUFile.eu Referenzprojekt | TunerPortal'
      : 'Built with TunerPortal – Discover ECUFile.eu | Case Study',
    description: isDe
      ? 'Entdecke ECUFile.eu – unseren eigenen produktiven ECU-Fileservice, komplett betrieben auf TunerPortal. Echte Kunden- und Admin-Ansichten sowie Automatisierungs-Workflow.'
      : 'Explore ECUFile.eu — our own fully operational ECU file service built on TunerPortal. Real customer portal, admin dashboard, and automated workflow.',
    type: 'article',
  });
}

export default async function EcuFileCaseStudyPage() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `/${locale}` },
    { name: 'Case Studies', url: `/${locale}/case-studies` },
    { name: 'ECUFile.eu', url: `/${locale}/case-studies/ecufile` },
  ]);

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteNav />

      <main>
        {/* Header */}
        <section className="pt-14 pb-16 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6">
              <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/case-studies" className="hover:text-zinc-900 dark:hover:text-white">Case Studies</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-zinc-900 dark:text-white font-medium">ECUFile.eu</span>
            </nav>

            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-mono font-semibold text-red-600 dark:text-red-400 mb-5">
              {isDe ? 'Offizieller Partner & Beispielportal · Live in Produktion' : 'Official Partner & Example Portal · Live in Production'}
            </span>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white mb-5">
              {isDe
                ? 'Mit TunerPortal gebaut – www.ecufile.eu'
                : 'Built with TunerPortal – Discover www.ecufile.eu'}
            </h1>

            <p className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
              {isDe
                ? 'Entdecke unseren offiziellen Partner und Beispiel-Fileservice www.ecufile.eu – und teste den echten Kunden-/Userbereich direkt live auf portal.ecufile.eu.'
                : 'Explore our official partner and example ECU file service at www.ecufile.eu — and test the real customer user area live at portal.ecufile.eu.'}
            </p>

            {/* Transparent Partner & Ownership Notice */}
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 flex items-start gap-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mb-8">
              <ShieldCheck className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-zinc-950 dark:text-white">
                  {isDe ? 'Offizielle Partner: ' : 'Official Partners: '}
                </strong>
                {isDe
                  ? 'www.ecufile.eu, www.Deepxclusive.com und www.tunerfiles.eu sind offizielle Partner und laufen auf derselben TunerPortal-Software, die auch dir zur Verfügung steht. Auf portal.ecufile.eu kannst du den echten Kunden-/Userbereich jederzeit selbst testen.'
                  : 'www.ecufile.eu, www.Deepxclusive.com, and www.tunerfiles.eu are official partners powered by the exact same TunerPortal software available to you. Visit portal.ecufile.eu anytime to experience and test the live customer user area.'}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={SITE_CONFIG.referenceProject.customerPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
              >
                {isDe ? 'Userbereich testen (portal.ecufile.eu)' : 'Test User Area (portal.ecufile.eu)'}
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.referenceProject.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                {isDe ? 'Beispiel-Landingpage (www.ecufile.eu)' : 'Visit Landing Page (www.ecufile.eu)'}
                <ExternalLink className="w-4 h-4" />
              </a>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
              >
                {isDe ? 'Eigenes Portal kostenlos starten' : 'Create Your Own Free Portal'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                WhatsApp
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SITE_CONFIG.officialPartners.map((partner) => (
                <a
                  key={partner.url}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] hover:border-red-500/40 transition-colors flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                      {isDe ? partner.roleDe : partner.roleEn}
                    </p>
                    <p className="font-display font-bold text-sm text-zinc-950 dark:text-white mt-0.5">
                      {partner.displayDomain}
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Real Product Views */}
        <section className="py-20 border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            {/* Customer View */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold">
                  01 · {isDe ? 'Kundenansicht' : 'Customer Portal View'}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
                  {isDe ? 'Strukturierter Upload statt WhatsApp-Chaos' : 'Guided ECU Upload & Instant Transparency'}
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {isDe
                    ? 'Auf ECUFile.eu melden sich Werkstätten und Tuner in ihrem eigenen Kundenbereich an, laden Original-ECU-Dateien hoch, sehen Preise vorab, laden fertige Dateien herunter und greifen jederzeit auf ihre PDF-Rechnungen zu.'
                    : 'Workshops and tuners log into a clean white-label portal, upload original ECU files, see transparent pricing before checkout, track live job status, and download completed files and PDF invoices anytime.'}
                </p>
                <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                  {(isDe
                    ? [
                        'Geführter ECU-Upload-Assistent mit automatischer Erkennung',
                        'Kunden-Credits, Online-Zahlung & automatische Rechnungen',
                        'Auftragsbezogener Live-Chat & Support-Tickets',
                      ]
                    : [
                        'Guided ECU upload wizard with automatic detection',
                        'Customer credits, online checkout & automated invoices',
                        'Order-linked file chat & structured support tickets',
                      ]
                  ).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-7">
                <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-[#111114] shadow-xl">
                  <div className="h-9 px-4 bg-zinc-900 border-b border-white/10 flex items-center gap-2 text-xs font-mono text-zinc-400">
                    <Lock className="w-3 h-3 text-emerald-400" />
                    <span>portal.ecufile.eu</span>
                  </div>
                  <Image
                    src="/screenshots/customer-new-file.png"
                    alt="Customer ECU file upload interface powered by TunerPortal"
                    width={1600}
                    height={950}
                    className="w-full h-auto block"
                  />
                </div>
              </div>
            </div>

            {/* Admin View */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1">
                <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-[#111114] shadow-xl">
                  <div className="h-9 px-4 bg-zinc-900 border-b border-white/10 flex items-center gap-2 text-xs font-mono text-zinc-400">
                    <Lock className="w-3 h-3 text-emerald-400" />
                    <span>admin.ecufile.eu</span>
                  </div>
                  <Image
                    src="/screenshots/admin-file-services.png"
                    alt="Admin file service dashboard managing active tuning orders"
                    width={1600}
                    height={950}
                    className="w-full h-auto block"
                  />
                </div>
              </div>
              <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
                <span className="font-mono text-xs uppercase tracking-wider text-red-600 dark:text-red-400 font-semibold">
                  02 · {isDe ? 'Admin-Ansicht & Automatisierung' : 'Admin Dashboard & Automation'}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
                  {isDe ? 'Zentrale Steuerung aller Aufträge, Preise & Automatisierungen' : 'Central Control Over Orders, Pricing & Automation'}
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {isDe
                    ? 'Im Admin-Dashboard laufen Kundenverwaltung, Preisregeln, Rechnungen, automatische File-Zuordnung und manuelle Nachbearbeitung an einer Stelle zusammen – ohne dass Kunden jemals eine Drittplattform sehen.'
                    : 'Inside the Admin Dashboard, customer accounts, pricing tiers, invoices, automated matching, and manual file handling run in one place — completely invisible to end customers.'}
                </p>
                <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                  {(isDe
                    ? [
                        'Automatische Prüfung bekannter Lösungen & WinOLS LUA',
                        'Saubere Übergabe unbekannter Files an Techniker',
                        'Vollständige Kontrolle über Branding, Preise & Zahlungsanbieter',
                      ]
                    : [
                        'Automated checking of known solutions & WinOLS LUA',
                        'Clean handoff of unmatched files to human engineers',
                        'Complete control over branding, pricing & payment gateways',
                      ]
                  ).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-20 bg-white dark:bg-[#09090b] text-center">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white mb-4">
              {isDe ? 'Baue dein eigenes Portal wie ECUFile.eu' : 'Build Your Own Portal Like ECUFile.eu'}
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-8">
              {isDe
                ? 'Kostenlose Einrichtung, eigene Domain und volle Markenkontrolle.'
                : 'Free portal setup, your own custom domain, and complete brand ownership.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
              >
                {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 font-semibold text-sm text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
              >
                {isDe ? 'Preise & Credits ansehen' : 'View Pricing & Credits'}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
