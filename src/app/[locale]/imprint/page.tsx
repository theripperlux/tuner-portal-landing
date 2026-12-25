import { getLocale } from 'next-intl/server';
import { SiteNav } from '@/components/SiteNav';
import { SITE_CONFIG } from '@/config/site';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/imprint',
    title: isDe ? 'Impressum | TunerPortal – DEEPXCLUSIVE SARLS' : 'Imprint | TunerPortal – DEEPXCLUSIVE SARLS',
    description: isDe
      ? 'Impressum und rechtliche Unternehmensangaben von TunerPortal (DEEPXCLUSIVE SARLS, Luxemburg).'
      : 'Legal imprint and corporate information for TunerPortal (DEEPXCLUSIVE SARLS, Luxembourg).',
  });
}

export default async function ImprintPage() {
  const locale = await getLocale();
  const isDe = locale === 'de';

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <SiteNav />
      <main className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto bg-white dark:bg-[#111114] p-8 sm:p-12 rounded-2xl border border-zinc-200 dark:border-white/10 shadow-sm space-y-6 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white">
            {isDe ? 'Impressum' : 'Legal Imprint'}
          </h1>

          <div className="space-y-1.5">
            <p className="font-semibold text-zinc-950 dark:text-white text-lg">
              {SITE_CONFIG.company.legalName}
            </p>
            <p>{SITE_CONFIG.company.address}</p>
            <p>{SITE_CONFIG.company.rcs}</p>
          </div>

          <div className="space-y-1.5 pt-4 border-t border-zinc-200 dark:border-white/10">
            <p>
              <strong>{isDe ? 'Vertretungsberechtigte Geschäftsführer' : 'Authorized Representatives'}:</strong>{' '}
              {SITE_CONFIG.company.representatives}
            </p>
            <p>
              <strong>{isDe ? 'USt-IdNr. (VAT-ID)' : 'VAT Identification Number'}:</strong>{' '}
              {SITE_CONFIG.company.vatId}
            </p>
          </div>

          <div className="space-y-1.5 pt-4 border-t border-zinc-200 dark:border-white/10">
            <p>
              <strong>{isDe ? 'Telefon' : 'Phone'}:</strong> {SITE_CONFIG.company.phone}
            </p>
            <p>
              <strong>WhatsApp:</strong> {SITE_CONFIG.whatsappDisplay}
            </p>
            <p>
              <strong>{isDe ? 'E-Mail (Support)' : 'Support Email'}:</strong>{' '}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="text-red-600 underline">
                {SITE_CONFIG.supportEmail}
              </a>
            </p>
            <p>
              <strong>{isDe ? 'E-Mail (Unternehmen)' : 'Corporate Email'}:</strong>{' '}
              <a href={`mailto:${SITE_CONFIG.company.email}`} className="text-red-600 underline">
                {SITE_CONFIG.company.email}
              </a>
            </p>
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-white/10 text-xs text-zinc-500">
            <p>
              {isDe
                ? 'Alle auf dieser Website genannten Marken Dritter (z. B. WinOLS, EVC, AutoTuner, Alientech KESS3, Magicmotorsport Flex, Stripe, PayPal, Mollie) sind Eigentum ihrer jeweiligen Rechteinhaber und dienen ausschließlich der Beschreibung technischer Schnittstellen.'
                : 'All third-party trademarks referenced on this website (including WinOLS, EVC, AutoTuner, Alientech KESS3, Magicmotorsport Flex, Stripe, PayPal, Mollie) are the property of their respective owners and are referenced solely to describe technical compatibility.'}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
