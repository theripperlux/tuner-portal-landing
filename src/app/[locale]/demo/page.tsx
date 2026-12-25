import { getLocale } from 'next-intl/server';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { PlayCircle, ArrowRight, MessageCircle, ExternalLink, Lock, ChevronRight } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { HeroPortalShowcase } from '@/components/home/HeroPortalShowcase';
import { SITE_CONFIG, getWhatsAppUrl } from '@/config/site';
import { buildBreadcrumbSchema, buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/demo',
    title: isDe ? 'Live Demo & Produkt-Rundgang | TunerPortal' : 'Live Demo & Product Walkthrough | TunerPortal',
    description: isDe
      ? 'Erlebe TunerPortal live in Aktion: Echtes Produktvideo, interaktive Admin- und Kundenportal-Vorschau sowie unser Live-Referenzportal ECUFile.eu.'
      : 'See TunerPortal in action: real product walkthrough video, interactive Admin Dashboard & Customer Portal previews, and our live deployment at ECUFile.eu.',
  });
}

export default async function DemoPage() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);

  const gallery = [
    {
      title: isDe ? 'Admin-Dashboard – Fileservice-Warteschlange' : 'Admin Dashboard – File Service Queue',
      desc: isDe ? 'Zentrale Bearbeitung neuer und abgeschlossener ECU-Aufträge.' : 'Central queue for new, active, and delivered ECU jobs.',
      src: '/admin_fileservice_v1.png',
    },
    {
      title: isDe ? 'Admin-Dashboard – Kunden & Händler' : 'Admin Dashboard – Customers & Dealers',
      desc: isDe ? 'Kundengruppen, Guthaben, Rabatte und Bestellhistorie.' : 'Customer groups, credit balances, discounts, and history.',
      src: '/admin_customer_v1.png',
    },
    {
      title: isDe ? 'Admin-Dashboard – Rechnungen & Zahlungen' : 'Admin Dashboard – Billing & Invoices',
      desc: isDe ? 'Automatisierte PDF-Rechnungen und Umsatzübersicht.' : 'Automated branded PDF invoices and revenue tracking.',
      src: '/admin_invoices_v1.png',
    },
    {
      title: isDe ? 'Kundenportal – ECU-Dateiupload' : 'Customer Portal – ECU File Upload',
      desc: isDe ? 'Geführter Upload mit Fahrzeugerkennung und Live-Preis.' : 'Guided upload with automatic detection and live pricing.',
      src: '/ui_customer_upload.png',
    },
    {
      title: isDe ? 'WinOLS Interceptor – Live-Monitor' : 'WinOLS Interceptor – Live Monitor',
      desc: isDe ? 'Lokale WinOLS-LUA-Automatisierung mit Status- & Log-Anzeige.' : 'Local WinOLS LUA automation with live status and logs.',
      src: '/screenshots/interceptor/dashbord.png',
    },
    {
      title: isDe ? 'EVC-Reseller & Plattform-Einstellungen' : 'EVC Reseller & Platform Settings',
      desc: isDe ? 'Zahlungsanbieter, EVC-API, SMTP und White-Label-Branding.' : 'Payment gateways, EVC API, SMTP, and white-label settings.',
      src: '/admin_settings_v1.png',
    },
  ];

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `/${locale}` },
    { name: 'Live Demo', url: `/${locale}/demo` },
  ]);

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteNav />

      <main>
        {/* Header */}
        <section className="pt-14 pb-16 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6">
              <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-zinc-900 dark:text-white font-medium">Live Demo</span>
            </nav>

            <div className="max-w-3xl mb-10">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-mono font-semibold text-red-600 dark:text-red-400 mb-4">
                <PlayCircle className="w-3.5 h-3.5" />
                {isDe ? 'Echte Produktansichten · Kein Mockup' : 'Real Software Preview · No Mockups'}
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white mb-4">
                {isDe ? 'Erlebe TunerPortal live in Aktion' : 'Explore TunerPortal in Action'}
              </h1>
              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {isDe
                  ? 'Sieh dir das echte Produktvideo an, wechsle zwischen Admin-Dashboard und Kundenportal oder teste unser eigenes Live-Portal ECUFile.eu.'
                  : 'Watch the real platform walkthrough video, switch between Admin Dashboard and Customer Portal views, or inspect our live deployment at ECUFile.eu.'}
              </p>
            </div>

            {/* Real Product Walkthrough Video */}
            <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-[#111114] shadow-2xl mb-10">
              <div className="h-10 px-4 bg-zinc-900 border-b border-white/10 flex items-center justify-between text-xs font-mono text-zinc-400">
                <span className="flex items-center gap-2">
                  <Lock className="w-3 h-3 text-emerald-400" />
                  TunerPortal Walkthrough
                </span>
                <span>HD Video</span>
              </div>
              <video
                controls
                preload="metadata"
                poster="/admin_fileservice_v1.png"
                className="w-full h-auto max-h-[620px] bg-black"
              >
                <source src="/features/Portal_video.mp4" type="video/mp4" />
              </video>
            </div>

            <div className="flex flex-wrap gap-3 mb-8">
              <a
                href={SITE_CONFIG.referenceProject.customerPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors shadow-lg shadow-emerald-600/20"
              >
                {isDe ? 'Userbereich live testen (portal.ecufile.eu)' : 'Test User Area Live (portal.ecufile.eu)'}
                <ExternalLink className="w-4 h-4" />
              </a>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
              >
                {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={SITE_CONFIG.referenceProject.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 font-semibold text-sm text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-white/10 transition-colors"
              >
                {isDe ? 'Beispiel-Landingpage (www.ecufile.eu)' : 'Example Landing Page (www.ecufile.eu)'}
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 font-semibold text-sm text-zinc-800 dark:text-zinc-200 hover:border-[#25D366] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                {isDe ? 'Persönliche Demo via WhatsApp' : 'Ask for a Live Walkthrough on WhatsApp'}
              </a>
            </div>

            {/* Official Partners Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SITE_CONFIG.officialPartners.map((partner) => (
                <a
                  key={partner.url}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] hover:border-red-500/40 transition-colors flex items-center justify-between gap-3"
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

        {/* Interactive Admin vs Customer Switcher */}
        <section className="py-20 border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white text-center mb-10">
              {isDe ? 'Admin-Dashboard vs. Kundenportal im direkten Wechsel' : 'Switch Between Admin Dashboard & Customer Portal'}
            </h2>
            <HeroPortalShowcase variant="standalone" />
          </div>
        </section>

        {/* Real Product Screenshot Gallery */}
        <section className="py-20 bg-white dark:bg-[#09090b]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white mb-8">
              {isDe ? 'Weitere echte Einblicke in die Software' : 'More Real Views Inside the Platform'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gallery.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111114] flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-zinc-900 border-b border-zinc-200 dark:border-white/10">
                    <Image
                      src={item.src}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display font-bold text-base text-zinc-950 dark:text-white mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
