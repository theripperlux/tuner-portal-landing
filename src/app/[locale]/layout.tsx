import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Inter, Outfit, JetBrains_Mono } from 'next/font/google';
import { routing } from '@/i18n/routing';
import { ACTIVE_LOCALES, isRtlLocale } from '@/config/site';
import { getValidGaId } from '@/lib/analytics';
import { buildGlobalOrganizationGraph, buildPageMetadata } from '@/lib/seo';
import '@/app/globals.css';

import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/components/AuthProvider';
import { GlobalConversionComponents } from '@/components/GlobalConversionComponents';
import { Footer } from '@/components/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = await getMessages({ locale });
  const seoHome = messages.SeoHomePage as Record<string, string> | undefined;

  const title =
    seoHome?.seoTitle ||
    'White Label ECU File Service Software | Create Your Own Tuning Portal | TunerPortal';
  const description =
    seoHome?.seoDesc ||
    'Launch your own professional white-label ECU file service portal under your own domain and brand. Free setup, WinOLS LUA & EVC reseller integration, Stripe/PayPal/Mollie billing.';

  return {
    ...buildPageMetadata({
      locale,
      path: '',
      title,
      description,
      keywords: [
        'White Label Tuning Portal',
        'White Label ECU File Service',
        'ECU File Service Software',
        'Tuning Portal Software',
        'WinOLS Automation',
        'EVC Reseller Portal',
        'Automated ECU File Service',
      ],
    }),
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/logo_small.png', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
      apple: '/logo.png',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(ACTIVE_LOCALES as readonly string[]).includes(locale)) notFound();

  const messages = await getMessages();
  const dir = isRtlLocale(locale) ? 'rtl' : 'ltr';
  const gaId = getValidGaId();
  const globalSchema = buildGlobalOrganizationGraph();

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${inter.variable} ${outfit.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Google Analytics 4 (G-MVSPE7P5QD) with strict Google Consent Mode v2 */}
        {gaId && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  window.gtag = function gtag(){window.dataLayer.push(arguments);};
                  window.gtag('consent', 'default', {
                    'ad_storage': 'denied',
                    'analytics_storage': 'denied',
                    'ad_user_data': 'denied',
                    'ad_personalization': 'denied',
                    'wait_for_update': 500
                  });
                  try {
                    var stored = localStorage.getItem('tp_cookie_consent_v1');
                    if (stored) {
                      var parsed = JSON.parse(stored);
                      window.gtag('consent', 'update', {
                        'analytics_storage': parsed.analytics ? 'granted' : 'denied',
                        'ad_storage': parsed.marketing ? 'granted' : 'denied',
                        'ad_user_data': parsed.marketing ? 'granted' : 'denied',
                        'ad_personalization': parsed.marketing ? 'granted' : 'denied'
                      });
                    }
                  } catch (e) {}
                  window.gtag('js', new Date());
                  window.gtag('config', '${gaId}', { 'anonymize_ip': true });
                `,
              }}
            />
          </>
        )}
      </head>
      <body className="antialiased font-sans bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
              {children}
              <Footer />
              <GlobalConversionComponents />
            </ThemeProvider>
          </AuthProvider>
        </NextIntlClientProvider>

        {/* Global Organization + WebSite + SoftwareApplication JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalSchema) }}
        />
      </body>
    </html>
  );
}
