import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ArrowRight, BookOpen, Calendar, Tag } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { getAllMdxContent } from '@/lib/mdx';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/blog',
    title: isDe ? 'Blog & Fachartikel für ECU-Fileservices | TunerPortal' : 'Blog & Guides for ECU File Services | TunerPortal',
    description: isDe
      ? 'Praxisnahe Fachartikel zu White-Label ECU-Fileservices, WinOLS LUA Automatisierung, EVC-Reseller-Portalen, Preisstrategien und Skalierung.'
      : 'Practical guides on white-label ECU file services, WinOLS LUA automation, EVC reseller portals, pricing strategies, and scaling your tuning business.',
  });
}

export default async function BlogHub({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations('BlogPage');
  const posts = getAllMdxContent('blog', locale);

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <SiteNav />

      <section className="pt-16 pb-16 border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090b]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-mono font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 mb-5">
            <BookOpen className="w-3.5 h-3.5" /> {t('badge')}
          </span>
          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-zinc-950 dark:text-white mb-5">
            {t('heroTitle')} <span className="text-red-600 dark:text-red-400">{t('heroHighlight')}</span>
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            {t('heroDesc')}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              href={`/blog/${post.slug}` as any}
              key={post.slug}
              className="group flex flex-col bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl p-6 hover:border-red-500/40 transition-all shadow-sm hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                {post.frontmatter.category && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-white/5 text-zinc-700 dark:text-zinc-300 text-[11px] font-mono font-semibold uppercase">
                    <Tag className="w-3 h-3 text-red-600" />
                    {post.frontmatter.category}
                  </span>
                )}
                {post.frontmatter.date && (
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500">
                    <Calendar className="w-3 h-3" />
                    {post.frontmatter.date}
                  </span>
                )}
              </div>

              <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white mb-2.5 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
                {post.frontmatter.title}
              </h2>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 flex-1 line-clamp-3 leading-relaxed">
                {post.frontmatter.description}
              </p>

              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 dark:text-white group-hover:text-red-600 transition-colors mt-auto">
                {t('readArticle')}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}

          {posts.length === 0 && (
            <div className="col-span-full text-center py-20 text-zinc-500">
              {t('emptyState')}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
