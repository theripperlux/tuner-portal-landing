import { getLocale, getTranslations } from 'next-intl/server';
import { LeadForm } from '@/features/contact/lead-form';
import { Link } from '@/i18n/routing';
import { Mail, MessageCircle, MapPin, Phone, Building2, ChevronRight, ArrowRight } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { SITE_CONFIG, getWhatsAppUrl } from '@/config/site';
import { buildBreadcrumbSchema, buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/contact',
    title: isDe ? 'Kontakt & Support | TunerPortal' : 'Contact & Support | TunerPortal',
    description: isDe
      ? 'Kontaktiere das TunerPortal-Team per WhatsApp, E-Mail oder Telefon. Persönliche Hilfe bei Portal-Einrichtung, Domain, DNS, WinOLS und EVC-Reseller.'
      : 'Contact the TunerPortal team via WhatsApp, email, or phone. Direct assistance with portal setup, custom domains, DNS, WinOLS, and EVC reselling.',
  });
}

export default async function ContactPage() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);
  const tc = await getTranslations('Contact');

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `/${locale}` },
    { name: isDe ? 'Kontakt' : 'Contact', url: `/${locale}/contact` },
  ]);

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SiteNav />

      <main className="py-14 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6">
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-zinc-900 dark:text-white font-medium">
              {isDe ? 'Kontakt & Support' : 'Contact & Support'}
            </span>
          </nav>

          <div className="max-w-3xl mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-red-600 dark:text-red-400 font-semibold mb-3">
              {isDe ? 'Direkter Ansprechpartner' : 'Direct Support'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white mb-4">
              {isDe ? 'Kontakt & technischer Support' : 'Contact & Technical Support'}
            </h1>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400">
              {isDe
                ? 'Fragen zur Einrichtung, Domain- & DNS-Konfiguration, WinOLS LUA oder Preisen? Erreiche unser Team direkt ohne Warteschleife.'
                : 'Questions about portal setup, DNS & custom domains, WinOLS LUA, or pricing? Reach our team directly.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 hover:border-[#25D366] transition-all group"
            >
              <MessageCircle className="w-7 h-7 text-[#25D366] mb-4" />
              <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white mb-1">
                WhatsApp Support
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                {isDe ? 'Schnellster Weg für Setup- & Domain-Fragen.' : 'Fastest channel for setup & domain questions.'}
              </p>
              <span className="font-mono text-sm font-semibold text-zinc-950 dark:text-white group-hover:text-[#15803d] dark:group-hover:text-[#4ade80]">
                {SITE_CONFIG.whatsappDisplay} →
              </span>
            </a>

            <a
              href={`mailto:${SITE_CONFIG.supportEmail}`}
              className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 hover:border-red-500/50 transition-all group"
            >
              <Mail className="w-7 h-7 text-red-600 mb-4" />
              <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white mb-1">
                {isDe ? 'E-Mail-Support' : 'Email Support'}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                {isDe ? 'Für technische Anfragen, Migration & B2B.' : 'For technical inquiries, migration & B2B.'}
              </p>
              <span className="font-mono text-sm font-semibold text-zinc-950 dark:text-white group-hover:text-red-600">
                {SITE_CONFIG.supportEmail} →
              </span>
            </a>

            <a
              href={`tel:${SITE_CONFIG.company.phone.replace(/\s+/g, '')}`}
              className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 hover:border-zinc-400 transition-all group"
            >
              <Phone className="w-7 h-7 text-zinc-700 dark:text-zinc-300 mb-4" />
              <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white mb-1">
                {isDe ? 'Telefon' : 'Phone'}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                {isDe ? 'Unternehmenssitz in Luxemburg.' : 'Company office in Luxembourg.'}
              </p>
              <span className="font-mono text-sm font-semibold text-zinc-950 dark:text-white">
                {SITE_CONFIG.company.phone}
              </span>
            </a>
          </div>

          <section
            id="message"
            className="mb-12 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 scroll-mt-28"
          >
            <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white mb-1">{tc('formTitle')}</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
              {isDe
                ? 'Wir antworten in der Regel innerhalb eines Werktags.'
                : 'We usually reply within one business day.'}
            </p>
            <LeadForm />
          </section>

          <div className="p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-zinc-500 font-semibold">
                <Building2 className="w-4 h-4 text-red-600" />
                {isDe ? 'Betreibergesellschaft' : 'Operating Company'}
              </div>
              <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                {SITE_CONFIG.company.legalName}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                <span>{SITE_CONFIG.company.address}</span>
              </p>
              <p className="text-xs font-mono text-zinc-500">
                {SITE_CONFIG.company.rcs} · VAT: {SITE_CONFIG.company.vatId}
              </p>
            </div>
            <div className="space-y-3 md:text-end">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {isDe
                  ? 'Du möchtest dein eigenes Portal direkt kostenlos testen?'
                  : 'Ready to launch your own white-label portal for free?'}
              </p>
              <div className="flex flex-wrap md:justify-end gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
                >
                  {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/setup-guide"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-white/15 font-semibold text-sm text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
                >
                  Setup Guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
