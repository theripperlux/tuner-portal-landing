import { describe, expect, it, vi } from 'vitest';
import fs from 'fs/promises';
import path from 'path';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  notFound: vi.fn(),
  redirect: vi.fn(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
}));
vi.mock('next-intl', () => ({
  useLocale: () => 'en',
  useTranslations: () => (k: string) => k,
}));
vi.mock('next-intl/server', () => ({
  getLocale: async () => 'en',
  getTranslations: async () => (k: string) => k,
}));
vi.mock('@/i18n/routing', () => ({
  Link: () => null,
  redirect: vi.fn(),
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn() }),
  getPathname: ({ href, locale }: { href: string; locale: string }) => `/${locale}${href}`,
}));

import { ACTIVE_LOCALES, SITE_URL } from '@/config/site';
import { buildCanonicalUrl, buildLocaleAlternates, buildPageMetadata } from '@/lib/seo';
import { generateMetadata as generatePricingMetadata } from '@/app/[locale]/pricing/page';
import { generateMetadata as generateFeaturesMetadata } from '@/app/[locale]/features/page';
import { generateMetadata as generateAiMetadata } from '@/app/[locale]/ai-ecu-tuning/page';
import { generateMetadata as generateSetupMetadata } from '@/app/[locale]/setup-guide/page';
import { generateMetadata as generateGlossaryTermMetadata } from '@/app/[locale]/glossary/[term]/page';
import { generateMetadata as generateIntegrationMetadata } from '@/app/[locale]/integrations/[slug]/page';
import { generateMetadata as generateSeoSlugMetadata } from '@/app/[locale]/[slug]/page';
import { generateMetadata as generateTermsMetadata } from '@/app/[locale]/terms/page';
import { generateMetadata as generateWhyMetadata } from '@/app/[locale]/why-tunerportal/page';
import { generateMetadata as generateWinolsInterceptorMetadata } from '@/app/[locale]/winols-interceptor/page';
import { generateMetadata as generateBlogPostMetadata } from '@/app/[locale]/blog/[slug]/page';
import { generateMetadata as generateHomeMetadata } from '@/app/[locale]/page';

describe('Global Technical SEO — Centralized Canonical & Hreflang Architecture', () => {
  it('builds normalized absolute HTTPS canonicals on https://tunerportal.com without www or trailing slashes', () => {
    expect(buildCanonicalUrl('en', '')).toBe('https://tunerportal.com/en');
    expect(buildCanonicalUrl('de', '/')).toBe('https://tunerportal.com/de');
    expect(buildCanonicalUrl('de', '/pricing/')).toBe('https://tunerportal.com/de/pricing');
    expect(buildCanonicalUrl('de', 'glossary/ecu')).toBe('https://tunerportal.com/de/glossary/ecu');
    expect(buildCanonicalUrl('fr', '/integrations/autotuner')).toBe(
      'https://tunerportal.com/fr/integrations/autotuner'
    );
  });

  it('builds reciprocal hreflang alternates across all 12 active locales plus x-default', () => {
    const alts = buildLocaleAlternates('de', '/pricing');
    expect(alts.canonical).toBe('https://tunerportal.com/de/pricing');
    expect(alts.languages['x-default']).toBe('https://tunerportal.com/en/pricing');
    for (const loc of ACTIVE_LOCALES) {
      expect(alts.languages[loc]).toBe(`${SITE_URL}/${loc}/pricing`);
    }
  });

  it('limits hreflang alternates when availableLocales is provided (e.g. blog pools)', () => {
    const alts = buildLocaleAlternates('de', '/blog/winols-automation-guide', {
      availableLocales: ['en', 'de'],
    });
    expect(alts.canonical).toBe('https://tunerportal.com/de/blog/winols-automation-guide');
    expect(Object.keys(alts.languages).sort()).toEqual(['de', 'en', 'x-default']);
    expect(alts.languages.en).toBe('https://tunerportal.com/en/blog/winols-automation-guide');
    expect(alts.languages.de).toBe('https://tunerportal.com/de/blog/winols-automation-guide');
  });

  it('aligns openGraph.url identically with the preferred canonical URL', () => {
    const meta = buildPageMetadata({
      locale: 'de',
      path: '/features',
      title: 'Features | TunerPortal',
      description: 'All platform features.',
    });
    expect(meta.alternates?.canonical).toBe('https://tunerportal.com/de/features');
    expect(meta.openGraph?.url).toBe('https://tunerportal.com/de/features');
  });

  it('prevents [locale]/layout.tsx from ever setting homepage canonical, hreflang, or openGraph.url', async () => {
    const layoutPath = path.join(process.cwd(), 'src', 'app', '[locale]', 'layout.tsx');
    const raw = await fs.readFile(layoutPath, 'utf-8');
    const codeOnly = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(codeOnly).not.toContain('buildPageMetadata(');
    expect(codeOnly).not.toContain('alternates:');
    expect(codeOnly).not.toContain('canonical:');
  });
});

describe('Phase 10 — Explicit Canonical, Hreflang & OG URL Regression Tests', () => {
  const cases: {
    label: string;
    expectedCanonical: string;
    locale: string;
    run: () => Promise<any>;
  }[] = [
    {
      label: '/en homepage',
      expectedCanonical: 'https://tunerportal.com/en',
      locale: 'en',
      run: () => generateHomeMetadata({ params: Promise.resolve({ locale: 'en' }) }),
    },
    {
      label: '/de/features',
      expectedCanonical: 'https://tunerportal.com/de/features',
      locale: 'de',
      run: () => generateFeaturesMetadata({ params: Promise.resolve({ locale: 'de' }) }),
    },
    {
      label: '/de/pricing',
      expectedCanonical: 'https://tunerportal.com/de/pricing',
      locale: 'de',
      run: () => generatePricingMetadata({ params: Promise.resolve({ locale: 'de' }) }),
    },
    {
      label: '/en/pricing',
      expectedCanonical: 'https://tunerportal.com/en/pricing',
      locale: 'en',
      run: () => generatePricingMetadata({ params: Promise.resolve({ locale: 'en' }) }),
    },
    {
      label: '/de/ai-ecu-tuning',
      expectedCanonical: 'https://tunerportal.com/de/ai-ecu-tuning',
      locale: 'de',
      run: () => generateAiMetadata({ params: Promise.resolve({ locale: 'de' }) }),
    },
    {
      label: '/de/setup-guide',
      expectedCanonical: 'https://tunerportal.com/de/setup-guide',
      locale: 'de',
      run: () => generateSetupMetadata({ params: Promise.resolve({ locale: 'de' }) }),
    },
    {
      label: '/de/glossary/ecu',
      expectedCanonical: 'https://tunerportal.com/de/glossary/ecu',
      locale: 'de',
      run: () =>
        generateGlossaryTermMetadata({
          params: Promise.resolve({ locale: 'de', term: 'ecu' }),
        }),
    },
    {
      label: '/de/integrations/autotuner',
      expectedCanonical: 'https://tunerportal.com/de/integrations/autotuner',
      locale: 'de',
      run: () =>
        generateIntegrationMetadata({
          params: Promise.resolve({ locale: 'de', slug: 'autotuner' }),
        }),
    },
    {
      label: '/en/white-label-tuning-portal',
      expectedCanonical: 'https://tunerportal.com/en/white-label-tuning-portal',
      locale: 'en',
      run: () =>
        generateSeoSlugMetadata({
          params: Promise.resolve({ locale: 'en', slug: 'white-label-tuning-portal' }),
        }),
    },
    {
      label: '/de/winols-interceptor',
      expectedCanonical: 'https://tunerportal.com/de/winols-interceptor',
      locale: 'de',
      run: () => generateWinolsInterceptorMetadata({ params: Promise.resolve({ locale: 'de' }) }),
    },
    {
      label: '/de/why-tunerportal',
      expectedCanonical: 'https://tunerportal.com/de/why-tunerportal',
      locale: 'de',
      run: () => generateWhyMetadata({ params: Promise.resolve({ locale: 'de' }) }),
    },
    {
      label: '/de/terms',
      expectedCanonical: 'https://tunerportal.com/de/terms',
      locale: 'de',
      run: () => generateTermsMetadata({ params: Promise.resolve({ locale: 'de' }) }),
    },
    {
      label: '/de/blog/marketing-your-tuning-shop',
      expectedCanonical: 'https://tunerportal.com/de/blog/marketing-your-tuning-shop',
      locale: 'de',
      run: () =>
        generateBlogPostMetadata({
          params: Promise.resolve({ locale: 'de', slug: 'marketing-your-tuning-shop' }),
        }),
    },
  ];

  for (const tc of cases) {
    it(`generates self-referencing canonical, hreflang, and og:url for ${tc.label}`, async () => {
      const meta = await tc.run();
      expect(meta.alternates?.canonical).toBe(tc.expectedCanonical);
      expect(meta.openGraph?.url).toBe(tc.expectedCanonical);
      const langs = meta.alternates?.languages as Record<string, string> | undefined;
      expect(langs).toBeDefined();
      expect(langs?.[tc.locale]).toBe(tc.expectedCanonical);
      expect(langs?.['x-default']).toMatch(/^https:\/\/tunerportal\.com\/[a-z]{2}/);
      // Never inherit homepage canonical on subpages
      if (tc.expectedCanonical !== `${SITE_URL}/${tc.locale}`) {
        expect(meta.alternates?.canonical).not.toBe(`${SITE_URL}/${tc.locale}`);
        expect(langs?.[tc.locale]).not.toBe(`${SITE_URL}/${tc.locale}`);
      }
      expect(meta.title).toBeTruthy();
      expect(meta.description).toBeTruthy();
    });
  }

  it('verifies all 12 locales produce unique localized titles on core & landing routes (zero EN fallback)', async () => {
    const directRegistryRoutes = [
      '',
      '/winols-automation',
      '/evc-reseller-portal',
      '/dyno-configurator',
      '/demo',
      '/setup-guide',
      '/ai-ecu-tuning',
      '/glossary',
      '/glossary/ecu',
      '/integrations/autotuner',
      '/terms',
    ];

    for (const route of directRegistryRoutes) {
      const enMeta = buildPageMetadata({
        locale: 'en',
        path: route,
        title: 'Fallback EN',
        description: 'Fallback EN desc',
      });
      for (const loc of ACTIVE_LOCALES) {
        if (loc === 'en') continue;
        const locMeta = buildPageMetadata({
          locale: loc,
          path: route,
          title: 'Fallback EN',
          description: 'Fallback EN desc',
        });
        expect(locMeta.title).toBeTruthy();
        expect(locMeta.title).not.toBe(enMeta.title);
        expect(locMeta.description).not.toBe(enMeta.description);
        expect(locMeta.alternates?.canonical).toBe(`${SITE_URL}/${loc}${route}`);
        expect(locMeta.openGraph?.url).toBe(`${SITE_URL}/${loc}${route}`);
      }
    }

    // Also verify dynamic SEO landing pages via actual generateMetadata() across all 12 locales
    for (const slug of ['white-label-tuning-portal', 'api-integration', 'tuning-portal-software']) {
      const enMeta = await generateSeoSlugMetadata({
        params: Promise.resolve({ locale: 'en', slug }),
      });
      for (const loc of ACTIVE_LOCALES) {
        if (loc === 'en') continue;
        const locMeta = await generateSeoSlugMetadata({
          params: Promise.resolve({ locale: loc, slug }),
        });
        expect(locMeta.title).toBeTruthy();
        expect(locMeta.title).not.toBe(enMeta.title);
        expect(locMeta.description).not.toBe(enMeta.description);
        expect(locMeta.alternates?.canonical).toBe(`${SITE_URL}/${loc}/${slug}`);
        expect(locMeta.openGraph?.url).toBe(`${SITE_URL}/${loc}/${slug}`);
      }
    }
  });

  it('verifies sitemap excludes redirected /features/[slug] and nonexistent /funktionen or /loesungen paths', async () => {
    const sitemapSrc = await fs.readFile(path.join(process.cwd(), 'src', 'app', 'sitemap.ts'), 'utf-8');
    expect(sitemapSrc).not.toContain("getPublishedContent('feature')");
    const routingSrc = await fs.readFile(path.join(process.cwd(), 'src', 'i18n', 'routing.ts'), 'utf-8');
    expect(routingSrc).not.toContain("'/funktionen'");
    expect(routingSrc).not.toContain("'/loesungen'");
  });
});
