'use client';

import { useState, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { getWhatsAppUrl } from '@/config/site';
import {
  CONSENT_STORAGE_KEY,
  ConsentPreferences,
  applyGtagConsent,
  readStoredConsent,
  trackEvent,
} from '@/lib/analytics';

const COOKIE_COPY: Record<
  string,
  {
    title: string;
    desc: string;
    acceptAll: string;
    essentialOnly: string;
    customize: string;
    save: string;
    necessaryLabel: string;
    necessaryDesc: string;
    analyticsLabel: string;
    analyticsDesc: string;
    privacyLink: string;
    whatsappLabel: string;
  }
> = {
  de: {
    title: 'Datenschutz & Cookies',
    desc: 'Wir nutzen technisch notwendige Cookies für den Betrieb der Website sowie – nur mit deiner Zustimmung – datenschutzfreundliche Analysen zur Verbesserung unserer Plattform.',
    acceptAll: 'Alle akzeptieren',
    essentialOnly: 'Nur notwendige',
    customize: 'Einstellungen',
    save: 'Auswahl speichern',
    necessaryLabel: 'Technisch notwendig',
    necessaryDesc: 'Erforderlich für Sitzung, Sprachauswahl und Sicherheit. Immer aktiv.',
    analyticsLabel: 'Analyse (Google Analytics 4)',
    analyticsDesc: 'Hilft uns, Seitenaufrufe und Spracheinstellungen anonymisiert auszuwerten. Keine personenbezogenen Daten oder Kundendomains.',
    privacyLink: 'Datenschutzerklärung',
    whatsappLabel: 'WhatsApp-Hilfe',
  },
  fr: {
    title: 'Confidentialité & Cookies',
    desc: 'Nous utilisons des cookies strictement nécessaires et, uniquement avec votre accord, des analyses anonymisées pour améliorer TunerPortal.',
    acceptAll: 'Tout accepter',
    essentialOnly: 'Essentiels uniquement',
    customize: 'Personnaliser',
    save: 'Enregistrer',
    necessaryLabel: 'Strictement nécessaires',
    necessaryDesc: 'Indispensables à la sécurité, la connexion et la langue.',
    analyticsLabel: 'Analytique (Google Analytics 4)',
    analyticsDesc: 'Mesure anonyme sans e-mails, domaines clients ni noms de fichiers ECU.',
    privacyLink: 'Politique de confidentialité',
    whatsappLabel: 'Support WhatsApp',
  },
  es: {
    title: 'Privacidad y Cookies',
    desc: 'Usamos cookies técnicas necesarias y, solo con tu consentimiento, analíticas respetuosas con la privacidad para mejorar TunerPortal.',
    acceptAll: 'Aceptar todo',
    essentialOnly: 'Solo esenciales',
    customize: 'Configurar',
    save: 'Guardar',
    necessaryLabel: 'Estrictamente necesarias',
    necessaryDesc: 'Necesarias para sesión, seguridad e idioma.',
    analyticsLabel: 'Analítica (Google Analytics 4)',
    analyticsDesc: 'Medición anónima sin correos, dominios ni nombres de archivos ECU.',
    privacyLink: 'Política de privacidad',
    whatsappLabel: 'Soporte WhatsApp',
  },
  it: {
    title: 'Privacy e Cookie',
    desc: 'Utilizziamo cookie tecnici necessari e, solo con il tuo consenso, analisi rispettose della privacy per migliorare TunerPortal.',
    acceptAll: 'Accetta tutto',
    essentialOnly: 'Solo essenziali',
    customize: 'Personalizza',
    save: 'Salva preferenze',
    necessaryLabel: 'Strettamente necessari',
    necessaryDesc: 'Necessari per sicurezza, sessione e lingua.',
    analyticsLabel: 'Analitica (Google Analytics 4)',
    analyticsDesc: 'Statistiche anonime senza email, domini o nomi di file ECU.',
    privacyLink: 'Informativa sulla privacy',
    whatsappLabel: 'Supporto WhatsApp',
  },
  nl: {
    title: 'Privacy & Cookies',
    desc: 'Wij gebruiken strikt noodzakelijke cookies en, alleen met jouw toestemming, privacyvriendelijke statistieken.',
    acceptAll: 'Alles accepteren',
    essentialOnly: 'Alleen noodzakelijk',
    customize: 'Instellingen',
    save: 'Opslaan',
    necessaryLabel: 'Strikt noodzakelijk',
    necessaryDesc: 'Nodig voor sessie, beveiliging en taalvoorkeur.',
    analyticsLabel: 'Statistieken (Google Analytics 4)',
    analyticsDesc: 'Geanonimiseerde metingen zonder e-mails, domeinen of ECU-bestandsnamen.',
    privacyLink: 'Privacybeleid',
    whatsappLabel: 'WhatsApp-hulp',
  },
  ar: {
    title: 'الخصوصية وملفات تعريف الارتباط',
    desc: 'نستخدم ملفات تعريف ارتباط ضرورية لتشغيل الموقع، وبموافقتك فقط نستخدم تحليلات تحترم الخصوصية لتحسين المنصة.',
    acceptAll: 'قبول الكل',
    essentialOnly: 'الضرورية فقط',
    customize: 'تخصيص',
    save: 'حفظ التفضيلات',
    necessaryLabel: 'ضرورية تمامًا',
    necessaryDesc: 'مطلوبة للأمان وتسجيل الدخول وتفضيل اللغة.',
    analyticsLabel: 'التحليلات (Google Analytics 4)',
    analyticsDesc: 'قياس مجهول بدون جمع البريد الإلكتروني أو النطاقات أو أسماء ملفات ECU.',
    privacyLink: 'سياسة الخصوصية',
    whatsappLabel: 'دعم واتساب',
  },
  en: {
    title: 'Privacy & Cookies',
    desc: 'We use strictly necessary cookies to run this site and, only with your consent, privacy-respecting analytics to improve TunerPortal.',
    acceptAll: 'Accept all',
    essentialOnly: 'Essential only',
    customize: 'Customize',
    save: 'Save preferences',
    necessaryLabel: 'Strictly necessary',
    necessaryDesc: 'Required for session security, authentication, and language preferences. Always active.',
    analyticsLabel: 'Analytics (Google Analytics 4)',
    analyticsDesc: 'Helps us measure page performance and onboarding funnels without collecting emails, customer domains, or ECU filenames.',
    privacyLink: 'Privacy Policy',
    whatsappLabel: 'WhatsApp Support',
  },
};

export function openCookieSettings() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tp-open-cookie-settings'));
  }
}

export function GlobalConversionComponents() {
  const locale = useLocale();
  const pathname = usePathname();
  const copy = COOKIE_COPY[locale] || COOKIE_COPY.en;

  const [bannerOpen, setBannerOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  // Do not show marketing WhatsApp widget over private authenticated dashboard/admin screens
  const isPrivateAppRoute =
    pathname?.includes('/dashboard') || pathname?.includes('/admin');

  useEffect(() => {
    const existing = readStoredConsent();
    if (!existing) {
      setBannerOpen(true);
    } else {
      setAnalyticsEnabled(existing.analytics);
      applyGtagConsent(existing);
    }

    const reopenHandler = () => {
      const current = readStoredConsent();
      setAnalyticsEnabled(Boolean(current?.analytics));
      setCustomizeOpen(true);
      setBannerOpen(true);
    };

    window.addEventListener('tp-open-cookie-settings', reopenHandler);
    return () => window.removeEventListener('tp-open-cookie-settings', reopenHandler);
  }, []);

  // Track client-side SPA page transitions once analytics consent is granted
  const lastTrackedPath = useState<{ current: string }>({ current: '' })[0];
  useEffect(() => {
    if (!pathname || pathname === lastTrackedPath.current) return;
    const prev = lastTrackedPath.current;
    lastTrackedPath.current = pathname;
    if (!prev) return; // Initial load already tracked by gtag('config')
    trackEvent('page_view', {
      locale,
      page_path: pathname,
    });
  }, [pathname, locale, lastTrackedPath]);

  const persistConsent = (analytics: boolean, marketing: boolean) => {
    const prefs: ConsentPreferences = {
      necessary: true,
      analytics,
      marketing,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota / private mode failures
    }
    applyGtagConsent(prefs, analytics);
    setAnalyticsEnabled(analytics);
    setBannerOpen(false);
    setCustomizeOpen(false);
  };

  const whatsappHref = getWhatsAppUrl(locale);

  return (
    <>
      {/* Subtle, non-intrusive WhatsApp direct contact button (bottom-right, positioned above LiveChat if present, never overlapping cookie banner) */}
      {!isPrivateAppRoute && (
        <div
          className={`fixed end-5 z-40 transition-all duration-300 ${
            bannerOpen ? 'bottom-44 sm:bottom-28' : 'bottom-24'
          }`}
        >
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={copy.whatsappLabel}
            onClick={() =>
              trackEvent('whatsapp_click', {
                locale,
                location: 'floating_button',
              })
            }
            className="group inline-flex items-center gap-2.5 bg-[#18181b] dark:bg-white text-white dark:text-zinc-950 hover:bg-[#25D366] dark:hover:bg-[#25D366] dark:hover:text-white border border-black/10 dark:border-white/15 pl-3.5 pr-4 py-2.5 rounded-full shadow-lg shadow-black/15 transition-all duration-200 hover:-translate-y-0.5"
          >
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#25D366] text-white group-hover:bg-white/20 transition-colors shrink-0">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-3.5 h-3.5"
                aria-hidden="true"
              >
                <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.11.55 4.17 1.6 5.99L0 24l6.22-1.63a11.9 11.9 0 0 0 5.83 1.49h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.5-8.42zm-8.46 18.36h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.69.97.98-3.6-.23-.37a9.89 9.89 0 0 1-1.52-5.28c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.91a9.84 9.84 0 0 1 2.9 7c0 5.46-4.45 9.87-9.94 9.87zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
              </svg>
            </span>
            <span className="text-xs font-semibold tracking-tight hidden sm:inline">
              {copy.whatsappLabel}
            </span>
          </a>
        </div>
      )}

      {/* Privacy-compliant Cookie Consent Banner (bottom-left/full-width compact bar, never overlaps WhatsApp/LiveChat) */}
      {bannerOpen && (
        <div
          role="dialog"
          aria-label={copy.title}
          className="fixed bottom-4 start-4 end-4 sm:end-auto sm:max-w-lg z-[90] bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/15 rounded-2xl shadow-2xl shadow-black/20 p-5 text-zinc-900 dark:text-zinc-100"
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <Cookie className="w-4 h-4 text-red-600 shrink-0" />
              <h2 className="text-sm font-semibold">{copy.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => persistConsent(false, false)}
              aria-label="Close"
              className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
            {copy.desc}{' '}
            <Link
              href="/privacy"
              className="underline text-zinc-900 dark:text-white hover:text-red-600"
            >
              {copy.privacyLink}
            </Link>
            .
          </p>

          {customizeOpen && (
            <div className="space-y-3 mb-4 pt-3 border-t border-zinc-200 dark:border-white/10">
              <div className="flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    {copy.necessaryLabel}
                  </p>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {copy.necessaryDesc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked
                  disabled
                  className="mt-1 accent-red-600"
                  aria-label={copy.necessaryLabel}
                />
              </div>

              <label className="flex items-start justify-between gap-3 text-xs cursor-pointer">
                <div>
                  <p className="font-semibold">{copy.analyticsLabel}</p>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {copy.analyticsDesc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1 accent-red-600"
                />
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => persistConsent(true, true)}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
            >
              {copy.acceptAll}
            </button>
            <button
              type="button"
              onClick={() => persistConsent(false, false)}
              className="px-4 py-2 rounded-lg bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-900 dark:text-white text-xs font-semibold transition-colors"
            >
              {copy.essentialOnly}
            </button>
            {customizeOpen ? (
              <button
                type="button"
                onClick={() => persistConsent(analyticsEnabled, false)}
                className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-white/15 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
              >
                {copy.save}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                {copy.customize}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
