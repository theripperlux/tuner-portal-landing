import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Inter, Outfit, JetBrains_Mono } from 'next/font/google';
import { routing } from '@/i18n/routing';
import { ACTIVE_LOCALES, SITE_CONFIG, SITE_URL, isRtlLocale } from '@/config/site';
import { getValidGaId } from '@/lib/analytics';
import { buildGlobalOrganizationGraph } from '@/lib/seo';
import '@/app/globals.css';

import { ThemeProvider } from '@/components/ThemeProvider';
import { GlobalConversionComponents } from '@/components/GlobalConversionComponents';
import { LiveChatWidget } from '@/features/live-chat/live-chat-widget';
import { ConsentGatedAnalytics } from '@/components/ConsentGatedAnalytics';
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

/**
 * IMPORTANT (Global Technical SEO Architecture):
 * Never define `alternates.canonical`, `alternates.languages`, or `openGraph.url`
 * in this parent locale layout, because Next.js merges layout metadata into every
 * child route and any subpage without explicit overrides would accidentally inherit
 * the homepage canonical URL and homepage hreflang cluster.
 *
 * Each page (including `[locale]/page.tsx`) defines its own self-referencing
 * canonical, hreflang alternates, and Open Graph URL via `buildPageMetadata()`.
 */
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
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: {
      siteName: SITE_CONFIG.brandName,
      type: 'website',
      images: [
        {
          url: `${SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      images: [`${SITE_URL}/opengraph-image`],
    },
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
      <body className="antialiased font-sans bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            {children}
            <Footer />
            <GlobalConversionComponents />
            <LiveChatWidget />
            {gaId && <ConsentGatedAnalytics gaId={gaId} />}
          </ThemeProvider>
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
