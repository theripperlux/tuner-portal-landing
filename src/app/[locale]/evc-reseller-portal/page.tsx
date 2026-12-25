import { getLocale } from 'next-intl/server';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  Network,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  PlayCircle,
  ChevronRight,
  ShieldCheck,
  KeyRound,
  ShoppingCart,
  Terminal,
} from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { FaqAccordion } from '@/components/FaqAccordion';
import { getWhatsAppUrl } from '@/config/site';
import { buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/evc-reseller-portal',
    title: isDe
      ? 'EVC Reseller Portal & API Integration | TunerPortal'
      : 'EVC Reseller Portal & API Integration | TunerPortal',
    description: isDe
      ? 'Binde deinen bestehenden EVC-Reseller-Account in dein White-Label-Tuning-Portal ein. Verkaufe EVC-Credit-Pakete direkt im Shop und automatisiere die Auslieferung an Kunden.'
      : 'Connect your existing EVC Reseller account to your white-label tuning portal. Sell EVC credit packages inside your branded shop with automated customer delivery.',
    keywords: [
      'EVC Reseller Portal',
      'EVC Reseller Software',
      'EVC Reseller API',
      'White Label Tuning Portal',
      'WinOLS Reseller Portal',
    ],
  });
}

export default async function EvcResellerPortalPage() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);

  const faqs = isDe
    ? [
        {
          q: 'Worin liegt der Unterschied zwischen EVC-Reseller-Integration und WinOLS LUA?',
          a: 'Die EVC-Reseller-Integration verbindet deinen bestehenden EVC-Reseller-Account per API mit deinem Portal-Shop, sodass Kunden EVC-Pakete direkt kaufen und automatisch gutgeschrieben bekommen. WinOLS LUA (TunerPortal Interceptor) hingegen automatisiert die lokale Bearbeitung von ECU-Dateien über deine eigene WinOLS-Datenbank. Beide Funktionen lassen sich unabhängig oder kombiniert nutzen.',
        },
        {
          q: 'Welche Voraussetzungen benötige ich für die EVC-Reseller-Anbindung?',
          a: 'Du benötigst einen eigenen, aktiven EVC-Reseller-Account mit freigeschalteten API-Zugangsdaten. Diese hinterlegst du direkt in den Einstellungen deines TunerPortal Admin-Dashboards.',
        },
        {
          q: 'Ist TunerPortal ein offizieller Partner von EVC electronic?',
          a: 'Nein. TunerPortal ist eine unabhängige White-Label-Softwareplattform, die eine technische Schnittstelle für bestehende EVC-Reseller-Accounts bereitstellt. Alle EVC-Marken und -Dienste gehören der EVC electronic GmbH.',
        },
        {
          q: 'Kann ich meine eigenen Preise für EVC-Pakete im Shop festlegen?',
          a: 'Ja. Du definierst deine EVC-Credit-Pakete, Verkaufspreise und Zahlungsanbieter (Stripe, PayPal, Mollie) vollständig selbst in deinem Admin-Dashboard – inklusive automatischer PDF-Rechnung.',
        },
      ]
    : [
        {
          q: 'What is the difference between EVC Reseller integration and WinOLS LUA?',
          a: 'EVC Reseller integration connects your existing EVC Reseller API to your portal shop so customers can purchase EVC credit packages that are delivered automatically to their EVC account. WinOLS LUA (TunerPortal Interceptor) automates local ECU file processing against your WinOLS project library. Both can be used independently or together.',
        },
        {
          q: 'What technical requirements are needed?',
          a: 'You need your own active EVC Reseller account with API credentials enabled. Simply enter those credentials inside your TunerPortal Admin Dashboard EVC settings.',
        },
        {
          q: 'Is TunerPortal an official partner of EVC electronic?',
          a: 'No. TunerPortal is an independent white-label software platform that offers technical API integration for existing EVC resellers. EVC and WinOLS are trademarks of EVC electronic GmbH.',
        },
        {
          q: 'Can I set my own selling prices for EVC packages?',
          a: 'Yes. You control package sizes, selling prices, payment providers (Stripe, PayPal, Mollie), and automated branded PDF invoices directly inside your Admin Dashboard.',
        },
      ];

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `/${locale}` },
    { name: 'Integrations', url: `/${locale}/features` },
    { name: 'EVC Reseller Portal', url: `/${locale}/evc-reseller-portal` },
  ]);
  const faqSchema = buildFaqSchema(faqs.map((f) => ({ question: f.q, answer: f.a })));

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <SiteNav />

      <main>
        {/* Hero */}
        <section className="pt-14 pb-20 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6">
              <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-zinc-900 dark:text-white font-medium">EVC Reseller Portal</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-mono font-semibold text-red-600 dark:text-red-400">
                  <Network className="w-3.5 h-3.5" />
                  EVC Reseller Integration
                </span>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-[1.08]">
                  {isDe
                    ? 'Dein eigenes White-Label-Portal für EVC-Reseller'
                    : 'Your White-Label Portal Built for EVC Resellers'}
                </h1>
                <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {isDe
                    ? 'Binde deinen bestehenden EVC-Reseller-Account direkt an dein Kundenportal an. Kunden kaufen EVC-Pakete online, bezahlen über Stripe, PayPal oder Mollie und erhalten ihre Credits vollautomatisch – inklusive PDF-Rechnung unter deiner Marke.'
                    : 'Connect your existing EVC Reseller account directly to your branded customer portal. Clients purchase EVC packages online via Stripe, PayPal, or Mollie and receive automated credit delivery with branded PDF invoices.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
                  >
                    {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/demo"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 font-semibold text-sm text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-white/10 transition-colors"
                  >
                    <PlayCircle className="w-4 h-4 text-red-600" />
                    Live Demo
                  </Link>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-[#111114] shadow-2xl">
                  <Image
                    src="/images/setup-guide/settings_evc.png"
                    alt="EVC Reseller API configuration panel in TunerPortal Admin Dashboard"
                    width={1600}
                    height={950}
                    className="w-full h-auto block"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Setup & Use Case */}
        <section className="py-20 border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 space-y-5">
              <KeyRound className="w-7 h-7 text-red-600" />
              <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                {isDe ? 'Einrichtungsprozess in 3 Schritten' : '3-Step EVC Reseller Setup'}
              </h2>
              <ol className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300 list-decimal list-inside leading-relaxed">
                <li>
                  {isDe
                    ? 'Öffne in deinem TunerPortal Admin-Dashboard die EVC-Reseller-Einstellungen.'
                    : 'Open the EVC Reseller settings section inside your TunerPortal Admin Dashboard.'}
                </li>
                <li>
                  {isDe
                    ? 'Hinterlege deine bestehenden EVC-Reseller-API-Zugangsdaten und definiere deine gewünschten EVC-Credit-Pakete im Portal-Shop.'
                    : 'Enter your existing EVC Reseller API credentials and configure your EVC credit packages in your portal shop.'}
                </li>
                <li>
                  {isDe
                    ? 'Kunden verknüpfen ihre EVC-Kundennummer, bezahlen direkt an deinen Zahlungsanbieter (Stripe/PayPal/Mollie) und erhalten ihre EVC-Credits automatisch.'
                    : 'Customers link their EVC customer number, pay directly through your Stripe/PayPal/Mollie gateway, and receive their EVC credits automatically.'}
                </li>
              </ol>
            </div>

            {/* EVC vs WinOLS LUA Comparison */}
            <div className="p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 space-y-5">
              <ShoppingCart className="w-7 h-7 text-red-600" />
              <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                {isDe ? 'EVC Reseller API vs. WinOLS LUA' : 'EVC Reseller API vs. WinOLS LUA'}
              </h2>
              <div className="space-y-4 text-sm">
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10">
                  <p className="font-semibold text-zinc-950 dark:text-white flex items-center gap-2 mb-1">
                    <Network className="w-4 h-4 text-red-600" />
                    EVC Reseller API
                  </p>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    {isDe
                      ? 'Für den Verkauf und die automatische Gutschrift von EVC-Credit-Paketen direkt im Kundenportal-Shop inkl. Abrechnung & EVC-Guthabenanzeige.'
                      : 'For selling and automatically crediting EVC credit packages directly in your customer portal shop, including billing and live EVC balance display.'}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10">
                  <p className="font-semibold text-zinc-950 dark:text-white flex items-center gap-2 mb-1">
                    <Terminal className="w-4 h-4 text-red-600" />
                    WinOLS LUA (Interceptor)
                  </p>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    {isDe
                      ? 'Für die automatische Bearbeitung hochgeladener Kunden-ECU-Dateien über deine lokale WinOLS-Projektdatenbank.'
                      : 'For automated processing of uploaded customer ECU files against your local WinOLS project library.'}
                  </p>
                </div>
              </div>
              <Link
                href="/winols-automation"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:underline"
              >
                {isDe ? 'Mehr zur WinOLS LUA Automatisierung →' : 'Explore WinOLS LUA Automation →'}
              </Link>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
            <div className="p-5 rounded-xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 flex items-start gap-3 text-xs text-zinc-600 dark:text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
              <span>
                {isDe
                  ? 'Transparenzhinweis: TunerPortal ist eine unabhängige Softwareplattform. EVC und WinOLS sind eingetragene Marken der EVC electronic GmbH; es wird keine unbestätigte offizielle Partnerschaft behauptet.'
                  : 'Disclosure: TunerPortal is an independent software platform. EVC and WinOLS are trademarks of EVC electronic GmbH; no unconfirmed official partnership is claimed.'}
              </span>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-bold text-zinc-950 dark:text-white text-center mb-10">
              {isDe ? 'Häufige Fragen für EVC-Reseller' : 'EVC Reseller FAQ'}
            </h2>
            <FaqAccordion items={faqs} />
          </div>
        </section>
      </main>
    </div>
  );
}
