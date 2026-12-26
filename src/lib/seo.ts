import type { Metadata } from 'next';
import { ACTIVE_LOCALES, SITE_CONFIG, SITE_URL } from '@/config/site';
import { PRICING_CONFIG } from '@/config/pricing';
import { getLocalizedRouteSeo } from '@/data/localizedSeoMeta';

const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  de: 'de_DE',
  fr: 'fr_FR',
  es: 'es_ES',
  it: 'it_IT',
  nl: 'nl_NL',
  ar: 'ar_AR',
  zh: 'zh_CN',
  no: 'nb_NO',
  pt: 'pt_PT',
  ru: 'ru_RU',
  sv: 'sv_SE',
};

/**
 * Normalizes a sub-path without locale into our canonical non-trailing-slash format:
 * '' | '/' -> ''
 * 'pricing/' -> '/pricing'
 * '/glossary/ecu' -> '/glossary/ecu'
 */
export function normalizeRoutePath(pathWithoutLocale: string): string {
  const trimmed = (pathWithoutLocale || '').trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '');
}

/**
 * Builds an absolute HTTPS canonical URL on the trusted production origin
 * (https://tunerportal.com — never www, never request host headers, never tracking params).
 */
export function buildCanonicalUrl(locale: string, pathWithoutLocale: string): string {
  const cleanPath = normalizeRoutePath(pathWithoutLocale);
  return `${SITE_URL}/${locale}${cleanPath}`;
}

/**
 * Builds canonical + reciprocal hreflang language alternates + x-default
 * for any path under /[locale] (e.g. '' for home, '/pricing', '/winols-automation').
 *
 * Pass `availableLocales` when a page only exists in a subset of locales (e.g. blog posts)
 * so hreflang never points to non-existent translations or 404s.
 */
export function buildLocaleAlternates(
  locale: string,
  pathWithoutLocale: string,
  options?: {
    canonicalOverride?: string;
    availableLocales?: readonly string[];
  }
) {
  const cleanPath = normalizeRoutePath(pathWithoutLocale);
  const locales =
    options?.availableLocales && options.availableLocales.length > 0
      ? options.availableLocales
      : ACTIVE_LOCALES;

  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = `${SITE_URL}/${loc}${cleanPath}`;
  }
  const xDefaultLocale = locales.includes('en') ? 'en' : locales[0] || locale;
  languages['x-default'] = `${SITE_URL}/${xDefaultLocale}${cleanPath}`;

  const canonical =
    options?.canonicalOverride && options.canonicalOverride.startsWith('https://')
      ? options.canonicalOverride.replace(/\/+$/, '')
      : `${SITE_URL}/${locale}${cleanPath}`;

  return {
    canonical,
    languages,
  };
}

export function buildPageMetadata(opts: {
  locale: string;
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  noIndex?: boolean;
  type?: 'website' | 'article';
  ogImage?: string;
  canonicalOverride?: string;
  availableLocales?: readonly string[];
}): Metadata {
  const cleanPath = normalizeRoutePath(opts.path);
  const localizedOverride = getLocalizedRouteSeo(cleanPath, opts.locale);
  const resolvedTitle = localizedOverride?.title || opts.title;
  const resolvedDescription = localizedOverride?.description || opts.description;

  const alternates = buildLocaleAlternates(opts.locale, cleanPath, {
    canonicalOverride: opts.canonicalOverride,
    availableLocales: opts.availableLocales,
  });
  const imageUrl = opts.ogImage
    ? opts.ogImage.startsWith('http')
      ? opts.ogImage
      : `${SITE_URL}${opts.ogImage}`
    : `${SITE_URL}/opengraph-image`;

  return {
    metadataBase: new URL(SITE_URL),
    title: resolvedTitle,
    description: resolvedDescription,
    keywords: opts.keywords,
    alternates,
    robots: opts.noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url: alternates.canonical,
      siteName: SITE_CONFIG.brandName,
      locale: OG_LOCALE_MAP[opts.locale] || 'en_US',
      type: opts.type || 'website',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: resolvedTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: resolvedTitle,
      description: resolvedDescription,
      images: [imageUrl],
    },
  };
}

export function buildGlobalOrganizationGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_CONFIG.brandName,
        legalName: SITE_CONFIG.company.legalName,
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/logo.png`,
        },
        email: SITE_CONFIG.supportEmail,
        telephone: SITE_CONFIG.company.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: "20, Rue d'Arlon",
          postalCode: 'L-9155',
          addressLocality: 'Grosbous',
          addressCountry: 'LU',
        },
        description:
          'White-label ECU file service portal software for tuning businesses, workshops, WinOLS users, and EVC reseller networks.',
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_CONFIG.brandName,
        url: SITE_URL,
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: [...ACTIVE_LOCALES],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#software`,
        name: SITE_CONFIG.brandName,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, Windows (WinOLS Interceptor)',
        url: SITE_URL,
        provider: { '@id': `${SITE_URL}/#organization` },
        description:
          'White-label ECU file service platform with custom domain, customer portal, admin dashboard, WinOLS LUA integration, EVC reseller support, Stripe/PayPal/Mollie payments, and automated invoicing.',
        offers: {
          '@type': 'Offer',
          name: 'Free Portal Setup (Pay-per-use Credit Model)',
          price: String(PRICING_CONFIG.setupFeeEur),
          priceCurrency: PRICING_CONFIG.currency,
          description:
            'Free account & portal setup (€0 setup fee). Usage is credit-based (1 Credit = €5 excl. VAT; minimum activation balance of 10 Credits / €50).',
          url: `${SITE_URL}/en/pricing`,
        },
      },
    ],
  };
}

export function buildBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function buildFaqSchema(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
