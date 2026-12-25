import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ChevronRight, MessageCircle, ArrowRight } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { FaqPageClient } from '@/components/FaqPageClient';
import { FAQ_ITEMS } from '@/data/faqData';
import { getWhatsAppUrl } from '@/config/site';
import { buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/faq',
    title: isDe
      ? 'FAQ – Häufige Fragen zu TunerPortal | White-Label ECU Fileservice'
      : 'FAQ – Frequently Asked Questions | TunerPortal',
    description: isDe
      ? 'Alle Antworten zu TunerPortal: kostenlose Einrichtung, Domain & Subdomains, Credits, WinOLS LUA, EVC Reseller, Auto Managed, Marketplace, Zahlungen und Datenschutz.'
      : 'Complete answers on TunerPortal: free setup, custom domain & subdomains, credits, WinOLS LUA, EVC resellers, Auto Managed, Marketplace, payments, and data ownership.',
  });
}

export default async function FaqPage() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `/${locale}` },
    { name: 'FAQ', url: `/${locale}/faq` },
  ]);
  const faqSchema = buildFaqSchema(
    FAQ_ITEMS.map((f) => ({
      question: isDe ? f.qDe : f.qEn,
      answer: isDe ? f.aDe : f.aEn,
    }))
  );

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <SiteNav />

      <main className="py-14 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6">
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-zinc-900 dark:text-white font-medium">FAQ</span>
          </nav>

          <div className="max-w-3xl mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-red-600 dark:text-red-400 font-semibold mb-3">
              {FAQ_ITEMS.length} {isDe ? 'Verifizierte Antworten' : 'Verified Answers'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white mb-4">
              {isDe ? 'Häufig gestellte Fragen' : 'Frequently Asked Questions'}
            </h1>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400">
              {isDe
                ? 'Direkte, transparente Antworten zu Einrichtung, Kosten, eigener Domain, WinOLS, EVC, Zahlungen und Datensicherheit.'
                : 'Direct, transparent answers covering portal setup, costs, custom domains, WinOLS, EVC, payments, and data ownership.'}
            </p>
          </div>

          <FaqPageClient locale={locale} />

          <div className="mt-14 p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-1">
                {isDe ? 'Noch eine spezifische Frage?' : 'Still have a specific question?'}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {isDe
                  ? 'Unser Team hilft dir direkt per WhatsApp oder E-Mail weiter.'
                  : 'Reach our team directly via WhatsApp or email — including domain & setup help.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-white/15 font-semibold text-sm text-zinc-900 dark:text-white hover:border-[#25D366] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                WhatsApp
              </a>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
              >
                {isDe ? 'Kostenloses Portal erstellen' : 'Create Free Portal'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
