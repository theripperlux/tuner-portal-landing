import type { MetadataRoute } from 'next';
import { ACTIVE_LOCALES, SITE_URL } from '@/config/site';
import { SEO_LANDING_SLUGS } from '@/data/seoLandingPages';
import { contentRepository } from '@/lib/api/LocalContentAdapter';
import { getTranslationAlternates, getLocalizedContentPath } from '@/i18n/routing';
import { isContentPublic } from '@/utils/contentUtils';
import { integrations } from '@/data/integrations';
import { glossary } from '@/data/glossary';
import { getAllMdxSlugs, getMdxContent } from '@/lib/mdx';
import { getPublicShowcaseData } from '@/lib/showcase/store';

function buildAlternatesForPath(path: string) {
  const clean = path === '' || path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  const languages: Record<string, string> = {};
  for (const loc of ACTIVE_LOCALES) {
    languages[loc] = `${SITE_URL}/${loc}${clean}`;
  }
  languages['x-default'] = `${SITE_URL}/en${clean}`;
  return { languages };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [];
  const now = new Date();
  const seen = new Set<string>();

  const pushRoute = (entry: MetadataRoute.Sitemap[number]) => {
    if (seen.has(entry.url)) return;
    seen.add(entry.url);
    routes.push(entry);
  };

  // 1. Homepage (all active locales with reciprocal hreflang + x-default)
  const homeAlternates = buildAlternatesForPath('');
  for (const locale of ACTIVE_LOCALES) {
    pushRoute({
      url: `${SITE_URL}/${locale}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
      alternates: homeAlternates,
    });
  }

  // 2. High-priority Core & Dedicated Landing Pages
  const corePaths: { path: string; priority: number; freq: 'weekly' | 'monthly' }[] = [
    { path: '/pricing', priority: 0.95, freq: 'weekly' },
    { path: '/features', priority: 0.95, freq: 'weekly' },
    { path: '/winols-automation', priority: 0.95, freq: 'weekly' },
    { path: '/evc-reseller-portal', priority: 0.95, freq: 'weekly' },
    { path: '/dyno-configurator', priority: 0.95, freq: 'weekly' },
    { path: '/powered-by-tunerportal', priority: 0.95, freq: 'weekly' },
    { path: '/demo', priority: 0.9, freq: 'weekly' },
    { path: '/setup-guide', priority: 0.9, freq: 'weekly' },
    { path: '/case-studies/ecufile', priority: 0.9, freq: 'monthly' },
    { path: '/case-studies', priority: 0.85, freq: 'monthly' },
    { path: '/faq', priority: 0.9, freq: 'weekly' },
    { path: '/contact', priority: 0.8, freq: 'monthly' },
    { path: '/blog', priority: 0.85, freq: 'weekly' },
    { path: '/winols-interceptor', priority: 0.85, freq: 'monthly' },
    { path: '/ai-ecu-tuning', priority: 0.8, freq: 'monthly' },
    { path: '/why-tunerportal', priority: 0.8, freq: 'monthly' },
    { path: '/glossary', priority: 0.75, freq: 'monthly' },
    { path: '/terms', priority: 0.4, freq: 'monthly' },
    { path: '/privacy', priority: 0.4, freq: 'monthly' },
    { path: '/imprint', priority: 0.4, freq: 'monthly' },
  ];

  const showcaseData = await getPublicShowcaseData().catch(() => null);
  const showcaseLastMod = showcaseData?.latestUpdatedAt
    ? new Date(showcaseData.latestUpdatedAt)
    : now;

  for (const item of corePaths) {
    const alternates = buildAlternatesForPath(item.path);
    const lastModified =
      item.path === '/powered-by-tunerportal' ? showcaseLastMod : now;
    for (const locale of ACTIVE_LOCALES) {
      pushRoute({
        url: `${SITE_URL}/${locale}${item.path}`,
        lastModified,
        changeFrequency: item.freq,
        priority: item.priority,
        alternates,
      });
    }
  }

  // 3. Structured 2026 International SEO Landing Pages
  for (const slug of SEO_LANDING_SLUGS) {
    const path = `/${slug}`;
    const alternates = buildAlternatesForPath(path);
    for (const locale of ACTIVE_LOCALES) {
      pushRoute({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.9,
        alternates,
      });
    }
  }

  // 4. MDX Blog Posts (EN & DE canonical pools with reciprocal hreflang & authentic lastModified)
  const enBlogSlugs = getAllMdxSlugs('blog', 'en');
  const deBlogSlugs = getAllMdxSlugs('blog', 'de');
  const enBlogSet = new Set(enBlogSlugs);
  const deBlogSet = new Set(deBlogSlugs);

  const buildBlogAlternates = (slug: string) => {
    const langs: Record<string, string> = {};
    if (enBlogSet.has(slug)) langs.en = `${SITE_URL}/en/blog/${slug}`;
    if (deBlogSet.has(slug)) langs.de = `${SITE_URL}/de/blog/${slug}`;
    langs['x-default'] = langs.en || langs.de;
    return { languages: langs };
  };

  const getBlogLastMod = (locale: string, slug: string): Date => {
    const post = getMdxContent('blog', locale, slug);
    const parsed = post?.frontmatter?.date ? new Date(post.frontmatter.date) : null;
    return parsed && !Number.isNaN(parsed.getTime()) ? parsed : now;
  };

  for (const slug of enBlogSlugs) {
    pushRoute({
      url: `${SITE_URL}/en/blog/${slug}`,
      lastModified: getBlogLastMod('en', slug),
      changeFrequency: 'monthly',
      priority: 0.75,
      alternates: buildBlogAlternates(slug),
    });
  }
  for (const slug of deBlogSlugs) {
    pushRoute({
      url: `${SITE_URL}/de/blog/${slug}`,
      lastModified: getBlogLastMod('de', slug),
      changeFrequency: 'monthly',
      priority: 0.75,
      alternates: buildBlogAlternates(slug),
    });
  }

  // 5. Universal Content Engine Pages (Solutions only — /features/[slug] redirects to /features)
  const solutions = await contentRepository.getPublishedContent('solution');
  const allUniversalContent = [...solutions];

  const groupedContent: Record<string, typeof allUniversalContent> = {};
  for (const item of allUniversalContent) {
    if (item.excludeFromSitemap || !isContentPublic(item) || item.noIndex) continue;
    if (!groupedContent[item.translationGroupId]) {
      groupedContent[item.translationGroupId] = [];
    }
    groupedContent[item.translationGroupId].push(item);
  }

  for (const group of Object.values(groupedContent)) {
    const { alternates, xDefault } = getTranslationAlternates(group);
    for (const item of group) {
      const currentPath = getLocalizedContentPath(item);
      pushRoute({
        url: `${SITE_URL}${currentPath}`,
        lastModified: new Date(item.updatedAt),
        changeFrequency: 'weekly',
        priority: item.seo.priority || 0.85,
        alternates:
          Object.keys(alternates).length > 0
            ? { languages: { ...alternates, 'x-default': xDefault } }
            : undefined,
      });
    }
  }

  // 6. Integrations & Glossary
  for (const integration of integrations) {
    const alternates = buildAlternatesForPath(`/integrations/${integration.slug}`);
    for (const locale of ACTIVE_LOCALES) {
      pushRoute({
        url: `${SITE_URL}/${locale}/integrations/${integration.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates,
      });
    }
  }

  for (const item of glossary) {
    const alternates = buildAlternatesForPath(`/glossary/${item.term}`);
    for (const locale of ACTIVE_LOCALES) {
      pushRoute({
        url: `${SITE_URL}/${locale}/glossary/${item.term}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates,
      });
    }
  }

  return routes;
}
