import { getLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { ArrowRight, Briefcase, ExternalLink } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { SITE_CONFIG } from '@/config/site';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/case-studies',
    title: isDe ? 'Case Studies & Referenzprojekte | TunerPortal' : 'Case Studies & Live Reference | TunerPortal',
    description: isDe
      ? 'Entdecke unser eigenes produktives Referenzprojekt ECUFile.eu sowie typische Praxis-Workflows für Einsteiger, Werkstätten und Fileservice-Anbieter.'
      : 'Explore our own live operational reference ECUFile.eu alongside real-world workflows for beginners, tuning workshops, and file service providers.',
  });
}

export default async function CaseStudiesHub() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const t = await getTranslations('CaseStudiesPage');

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <SiteNav />

      <section className="pt-16 pb-16 border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090b]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-mono font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 mb-5">
            <Briefcase className="w-3.5 h-3.5" /> {t('badge')}
          </span>
          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-zinc-950 dark:text-white mb-5">
            {isDe ? 'Praxisbeispiele & Live-Referenz' : 'Built with TunerPortal — Live Reference & Workflows'}
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            {t('heroDesc')}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Featured First-Party Reference: ECUFile.eu */}
          <div className="rounded-3xl overflow-hidden bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 shadow-lg grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-8 sm:p-10 space-y-4">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 font-mono text-xs font-semibold">
                {isDe ? 'Eigenes Referenzprojekt · Live' : 'First-Party Live Reference'}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
                {isDe ? 'Built with TunerPortal – ECUFile.eu' : 'Built with TunerPortal – Discover ECUFile.eu'}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {isDe
                  ? 'Unser eigener produktiver ECU-Fileservice läuft vollständig auf TunerPortal. Entdecke echte Kunden- und Admin-Ansichten sowie unseren Automatisierungs-Workflow.'
                  : 'Our own operational ECU file service runs entirely on TunerPortal. Explore real customer & admin views and our automated workflow.'}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/case-studies/ecufile"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
                >
                  {isDe ? 'Case Study ansehen' : 'Read Case Study'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={SITE_CONFIG.referenceProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-white/15 font-semibold text-sm text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
                >
                  ECUFile.eu <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div className="lg:col-span-6 relative aspect-[16/10] bg-zinc-900">
              <Image
                src="/screenshots/customer-dashboard.png"
                alt="ECUFile.eu customer portal powered by TunerPortal"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Workflow Scenarios Grid (Preserving existing routes) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href={'/case-studies/beginner-workflow' as any}
              className="group bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl p-7 flex flex-col hover:border-red-500/40 transition-all"
            >
              <span className="text-xs font-mono font-semibold text-red-600 dark:text-red-400 uppercase mb-3">
                {t('card1Tag')}
              </span>
              <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-3 group-hover:text-red-600 transition-colors">
                {t('card1Title')}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 flex-1">{t('card1Desc')}</p>
              <span className="text-sm font-semibold text-zinc-950 dark:text-white inline-flex items-center gap-1.5">
                {t('readCaseStudy')} <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href={'/case-studies/tuning-shop' as any}
              className="group bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl p-7 flex flex-col hover:border-red-500/40 transition-all"
            >
              <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 uppercase mb-3">
                {t('card2Tag')}
              </span>
              <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-3 group-hover:text-red-600 transition-colors">
                {t('card2Title')}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 flex-1">{t('card2Desc')}</p>
              <span className="text-sm font-semibold text-zinc-950 dark:text-white inline-flex items-center gap-1.5">
                {t('readCaseStudy')} <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href={'/case-studies/file-service' as any}
              className="group bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl p-7 flex flex-col hover:border-red-500/40 transition-all"
            >
              <span className="text-xs font-mono font-semibold text-zinc-500 uppercase mb-3">
                {t('card3Tag')}
              </span>
              <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white mb-3 group-hover:text-red-600 transition-colors">
                {t('card3Title')}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 flex-1">{t('card3Desc')}</p>
              <span className="text-sm font-semibold text-zinc-950 dark:text-white inline-flex items-center gap-1.5">
                {t('readCaseStudy')} <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
