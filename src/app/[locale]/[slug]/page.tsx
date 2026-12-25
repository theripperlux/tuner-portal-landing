import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ArrowRight, CheckCircle2, ChevronRight, MessageCircle, PlayCircle } from 'lucide-react';
import { getMdxContent } from '@/lib/mdx';
import { MdxRenderer } from '@/components/MdxRenderer';
import { SiteNav } from '@/components/SiteNav';
import { FaqAccordion } from '@/components/FaqAccordion';
import { SEO_LANDING_PAGES } from '@/data/seoLandingPages';
import { getWhatsAppUrl } from '@/config/site';
import { buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const isDe = locale === 'de';

  const structured = SEO_LANDING_PAGES[slug];
  if (structured) {
    return buildPageMetadata({
      locale,
      path: `/${slug}`,
      title: isDe ? structured.seoTitleDe : structured.seoTitleEn,
      description: isDe ? structured.seoDescDe : structured.seoDescEn,
      keywords: structured.keywords,
    });
  }

  const post = getMdxContent('landingpages', locale, slug);
  if (!post) {
    return { title: 'Not Found' };
  }

  return buildPageMetadata({
    locale,
    path: `/${slug}`,
    title: post.frontmatter.title,
    description: post.frontmatter.description,
  });
}

export default async function DynamicLandingPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);

  // 1. Check our rich, structured 2026 SEO Landing Pages first
  const structured = SEO_LANDING_PAGES[slug];
  if (structured) {
    const highlights = isDe ? structured.highlightsDe : structured.highlightsEn;
    const useCases = isDe ? structured.useCasesDe : structured.useCasesEn;
    const faqs = isDe ? structured.faqDe : structured.faqEn;

    const breadcrumbSchema = buildBreadcrumbSchema([
      { name: 'Home', url: `/${locale}` },
      { name: isDe ? structured.eyebrowDe : structured.eyebrowEn, url: `/${locale}/${slug}` },
    ]);
    const faqSchema = buildFaqSchema(faqs.map((f) => ({ question: f.q, answer: f.a })));

    return (
      <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        <SiteNav />

        <main>
          {/* Hero */}
          <section className="pt-14 pb-20 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6">
                <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">Home</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-zinc-900 dark:text-white font-medium">
                  {isDe ? structured.eyebrowDe : structured.eyebrowEn}
                </span>
              </nav>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-mono font-semibold text-red-600 dark:text-red-400">
                    {isDe ? structured.eyebrowDe : structured.eyebrowEn}
                  </span>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-[1.08]">
                    {isDe ? structured.titleDe : structured.titleEn}
                  </h1>
                  <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {isDe ? structured.heroSubDe : structured.heroSubEn}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
                    >
                      {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/demo"
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 font-semibold text-sm text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-white/10 transition-colors"
                    >
                      <PlayCircle className="w-4 h-4 text-red-600" />
                      Live Demo
                    </Link>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-[#111114] shadow-2xl">
                    <Image
                      src={structured.screenshot}
                      alt={isDe ? structured.screenshotAltDe : structured.screenshotAltEn}
                      width={1600}
                      height={950}
                      className="w-full h-auto block"
                      priority
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Key Capabilities */}
          <section className="py-20 border-b border-zinc-200 dark:border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                {highlights.map((h) => (
                  <div key={h.title} className="p-7 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10">
                    <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-2">
                      {h.title}
                    </h2>
                    <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {h.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Practical Use Cases + Internal Links */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 p-7 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10">
                  <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-4">
                    {isDe ? 'Typische Anwendungsfälle' : 'Practical Use Cases'}
                  </h2>
                  <ul className="space-y-3 text-sm sm:text-base text-zinc-700 dark:text-zinc-300">
                    {useCases.map((u) => (
                      <li key={u} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                        <span>{u}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5 p-7 rounded-2xl bg-zinc-100/70 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-4">
                  <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                    {isDe ? 'Weiterführende Themen' : 'Explore Related Modules'}
                  </h2>
                  <div className="space-y-2">
                    {structured.relatedSlugs.map((rel) => (
                      <Link
                        key={rel.href}
                        href={rel.href as any}
                        className="flex items-center justify-between px-4 py-3 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-white/10 text-sm font-semibold text-zinc-900 dark:text-white hover:border-red-500/40 transition-colors"
                      >
                        <span>{isDe ? rel.labelDe : rel.labelEn}</span>
                        <ArrowRight className="w-4 h-4 text-zinc-400" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-20 bg-white dark:bg-[#09090b]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="font-display text-3xl font-bold text-zinc-950 dark:text-white text-center mb-10">
                {isDe ? 'Häufige Fragen' : 'Frequently Asked Questions'}
              </h2>
              <FaqAccordion items={faqs} />
            </div>
          </section>
        </main>
      </div>
    );
  }

  // 2. Preserve all existing MDX landing pages cleanly
  const post = getMdxContent('landingpages', locale, slug);
  const t = await getTranslations('LandingPage');

  if (!post) {
    notFound();
  }

  const faqSchema = post.frontmatter.faq
    ? buildFaqSchema(
        post.frontmatter.faq.map((f: any) => ({
          question: f.question,
          answer: f.answer,
        }))
      )
    : null;

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] transition-colors">
      <SiteNav />

      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}

      <div className="pt-20 pb-16 border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090b]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight text-zinc-950 dark:text-white mb-5 leading-tight">
            {post.frontmatter.title}
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8 leading-relaxed max-w-3xl mx-auto">
            {post.frontmatter.description}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="bg-red-600 hover:bg-red-700 text-white px-7 py-3.5 rounded-xl font-semibold text-sm transition-colors"
            >
              {t('startFreeTrial')}
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-900 dark:text-white border border-zinc-200 dark:border-white/10 px-6 py-3.5 rounded-xl font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div id="content" className="py-16">
        <div className="max-w-3xl mx-auto px-6">
          <MdxRenderer source={post.content} />

          <div className="mt-16 p-8 bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200 dark:border-white/10 text-center">
            <h3 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mb-3">
              {t('ctaTitle')}
            </h3>
            <p className="text-zinc-600 dark:text-zinc-400 mb-6">{t('ctaDesc')}</p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-7 py-3.5 rounded-xl font-semibold text-sm transition-colors"
            >
              {t('ctaBtn')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
