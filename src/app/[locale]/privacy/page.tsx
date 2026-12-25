import { getLocale } from 'next-intl/server';
import { SiteNav } from '@/components/SiteNav';
import { SITE_CONFIG } from '@/config/site';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/privacy',
    title: isDe ? 'Datenschutzerklärung | TunerPortal' : 'Privacy Policy | TunerPortal',
    description: isDe
      ? 'Datenschutzerklärung von TunerPortal (DEEPXCLUSIVE SARLS) gemäß DSGVO: Hosting in Europa, Datenhoheit, Cookies & Google Analytics Consent Mode.'
      : 'Privacy Policy of TunerPortal (DEEPXCLUSIVE SARLS) under GDPR: European hosting, data ownership, cookies, and Google Analytics Consent Mode.',
  });
}

export default async function PrivacyPolicyPage() {
  const locale = await getLocale();
  const isDe = locale === 'de';

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <SiteNav />
      <main className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white dark:bg-[#111114] p-8 sm:p-12 rounded-2xl border border-zinc-200 dark:border-white/10 shadow-sm space-y-6 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white">
            {isDe ? 'Datenschutzerklärung (DSGVO)' : 'Privacy Policy (GDPR)'}
          </h1>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              1. {isDe ? 'Verantwortlicher' : 'Data Controller'}
            </h2>
            <p>
              <strong>{SITE_CONFIG.company.legalName}</strong> ({SITE_CONFIG.company.rcs})<br />
              {SITE_CONFIG.company.address}<br />
              {isDe ? 'Vertreten durch' : 'Represented by'}: {SITE_CONFIG.company.representatives}<br />
              VAT-ID: {SITE_CONFIG.company.vatId}<br />
              Email: {SITE_CONFIG.company.email} / {SITE_CONFIG.supportEmail}<br />
              Tel: {SITE_CONFIG.company.phone}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              2. {isDe ? 'Hosting & Datensicherheit' : 'Hosting & Data Security'}
            </h2>
            <p>
              {isDe
                ? 'Unsere Plattform und die White-Label-Portale werden auf DSGVO-konformen Servern in Europa betrieben. Die Übertragung sämtlicher Daten erfolgt ausschließlich verschlüsselt über HTTPS/SSL. Es besteht eine strikte Mandantentrennung zwischen einzelnen White-Label-Portalen.'
                : 'Our platform and white-label portals are hosted on GDPR-compliant servers in Europe. All data transmission is encrypted via HTTPS/SSL with strict tenant isolation between individual white-label portals.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              3. {isDe ? 'Datenhoheit für Portalbetreiber' : 'Data Ownership for Portal Operators'}
            </h2>
            <p>
              {isDe
                ? 'Als Betreiber eines eigenen TunerPortal-White-Label-Portals bleibst du alleiniger Eigentümer deiner Kundendaten sowie deiner hochgeladenen ECU- und Tuning-Dateien. DEEPXCLUSIVE SARLS verarbeitet diese Daten ausschließlich als Auftragsverarbeiter im Rahmen der technischen Bereitstellung der Plattform.'
                : 'As an operator of a white-label portal on TunerPortal, you retain full ownership of your customer records and uploaded ECU/tuning files. DEEPXCLUSIVE SARLS acts strictly as a technical data processor.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              4. {isDe ? 'Cookies, Consent Mode & Analyse' : 'Cookies, Consent Mode & Analytics'}
            </h2>
            <p>
              {isDe
                ? 'Technisch notwendige Cookies werden für Authentifizierung, Sicherheit und Spracheinstellungen eingesetzt. Optionale Analysen (Google Analytics 4) werden erst nach deiner ausdrücklichen Einwilligung über das Cookie-Banner aktiviert (Google Consent Mode v2 Standard: denied). E-Mail-Adressen, Kundendomains oder ECU-Dateinamen werden niemals an Analysedienste übertragen. Deine Auswahl kannst du jederzeit über „Cookie-Einstellungen“ im Footer ändern.'
                : 'Strictly necessary cookies are used for authentication, security, and language preferences. Optional analytics (Google Analytics 4) remain disabled by default (Google Consent Mode v2 default: denied) until you grant explicit consent via the cookie banner. Emails, customer domains, and ECU filenames are never transmitted to analytics. You may update your preferences anytime via "Cookie Settings" in the footer.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              5. {isDe ? 'Interaktive Vorschau & WhatsApp-Kontakt' : 'Interactive Domain Preview & WhatsApp'}
            </h2>
            <p>
              {isDe
                ? 'Eingaben im interaktiven Domain-Konfigurator sowie lokal getestete Logos werden ausschließlich in deinem Browser verarbeitet und nicht auf unseren Servern gespeichert. Externe WhatsApp-Widgets werden nicht vorab geladen; eine Verbindung zu WhatsApp erfolgt erst, wenn du aktiv auf einen WhatsApp-Link klickst.'
                : 'Inputs in the interactive domain configurator and locally tested logos are processed solely in your browser and are never stored on our servers. External WhatsApp scripts are not preloaded; a connection to WhatsApp only occurs when you actively click a WhatsApp link.'}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              6. {isDe ? 'Deine Rechte nach DSGVO' : 'Your Rights under GDPR'}
            </h2>
            <p>
              {isDe
                ? 'Du hast jederzeit das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerruf erteilter Einwilligungen. Wende dich dazu an '
                : 'You have the right to access, rectify, erase, restrict processing, request data portability, and withdraw consent at any time by contacting '}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="text-red-600 underline">
                {SITE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
