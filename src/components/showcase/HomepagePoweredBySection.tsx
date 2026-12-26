import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ArrowRight, Building2, Cpu, ExternalLink, Layers } from 'lucide-react';
import { getPublicShowcaseData } from '@/lib/showcase/store';

/**
 * PHASE 11 — Homepage Featured Showcase Section.
 * - Displays 6 to 8 featured approved independent references (falls back to top approved independent references).
 * - Automatically hides completely when there are ZERO approved public references.
 * - Never renders empty cards or invented businesses.
 */
export async function HomepagePoweredBySection() {
  const data = await getPublicShowcaseData();
  const displayList =
    data.featured.length > 0 ? data.featured.slice(0, 8) : data.independent.slice(0, 8);

  if (displayList.length === 0) {
    return null;
  }

  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'Showcase' });

  return (
    <section className="py-20 lg:py-28 bg-white dark:bg-[#07070a] text-zinc-950 dark:text-white border-b border-zinc-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-3xl">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-red-600 dark:text-red-400">
              {t('eyebrow')}
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] mt-3">
              {t('homeHeading')}
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t('homeSubheading')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/powered-by-tunerportal"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-sm font-semibold text-zinc-950 dark:text-white transition-colors"
            >
              {t('exploreAllIntegrations')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
            >
              {t('ctaCreateFreePortal')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayList.map((item) => {
            const relAttr = item.isSponsored
              ? 'noopener noreferrer sponsored'
              : 'noopener noreferrer';
            return (
              <a
                key={item.slug}
                href={item.publicCustomerUrl}
                target="_blank"
                rel={relAttr}
                className="group rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] hover:border-red-500/40 p-5 transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {item.companyLogo ? (
                      <img
                        src={item.companyLogo}
                        alt={t('logoAlt', { company: item.companyName })}
                        loading="lazy"
                        className="h-7 w-auto max-w-[140px] object-contain mb-2"
                      />
                    ) : null}
                    <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white truncate">
                      {item.companyName}
                    </h3>
                    <p className="font-mono text-xs text-zinc-500 truncate mt-0.5">
                      {item.displayDomain}
                    </p>
                  </div>
                  {item.countryCode && (
                    <img
                      src={`/flags/${item.countryCode.toLowerCase()}.svg`}
                      alt={item.countryCode}
                      width={20}
                      height={14}
                      loading="lazy"
                      className="w-5 h-3.5 rounded-[2px] object-cover border border-zinc-200 dark:border-white/15 shrink-0"
                    />
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-200/80 dark:border-white/10">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                    {item.integrationType === 'API_ONLY' ? (
                      <>
                        <Cpu className="w-3 h-3 text-sky-500" />
                        {t('badgeApiOnly')}
                      </>
                    ) : item.integrationType === 'HYBRID' ? (
                      <>
                        <Layers className="w-3 h-3 text-purple-500" />
                        {t('badgeHybrid')}
                      </>
                    ) : (
                      <>
                        <Building2 className="w-3 h-3 text-emerald-500" />
                        {t('badgeFullWhiteLabel')}
                      </>
                    )}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-red-500 transition-colors" />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
