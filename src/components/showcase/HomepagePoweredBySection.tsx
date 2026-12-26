import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ArrowRight, Building2, Cpu, Layers, Lock, Sparkles, Users, Webhook } from 'lucide-react';
import { getPublicShowcaseData } from '@/lib/showcase/store';
import { ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES } from '@/lib/showcase/illustrativeTemplates';
import type { AnonymousUserSizeRange, PublicIntegrationType } from '@/lib/showcase/types';

const SIZE_RANGE_KEY: Record<AnonymousUserSizeRange, string> = {
  '1_49': 'sizeRange_1_49',
  '50_99': 'sizeRange_50_99',
  '100_249': 'sizeRange_100_249',
  '250_499': 'sizeRange_250_499',
  '500_999': 'sizeRange_500_999',
  '1000_2499': 'sizeRange_1000_2499',
  '2500_4999': 'sizeRange_2500_4999',
  '5000_plus': 'sizeRange_5000_plus',
};

/**
 * PHASE 20 — Homepage Privacy-First Showcase Section.
 * - Never displays confidential independent customer names, domains, or invented user numbers.
 * - Displays verified ANONYMOUS implementations (and explicitly authorized PUBLIC_PARTNERs),
 *   or clearly labeled illustrative solution architectures when 0 anonymous items are active yet.
 * - Links directly to /{locale}/powered-by-tunerportal, /register, and /api-integration.
 */
export async function HomepagePoweredBySection() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'Showcase' });
  const data = await getPublicShowcaseData();

  const hasLiveAnonymous = data.anonymousImplementations.length > 0;
  const liveCards = (
    data.featuredAnonymous.length > 0
      ? data.featuredAnonymous
      : data.anonymousImplementations
  ).slice(0, 4);

  const badgeIcon = (type: PublicIntegrationType | null) => {
    if (type === 'API_ONLY') return <Cpu className="w-3 h-3 text-sky-500" />;
    if (type === 'HYBRID') return <Layers className="w-3 h-3 text-purple-500" />;
    return <Building2 className="w-3 h-3 text-emerald-500" />;
  };

  const badgeText = (type: PublicIntegrationType | null) => {
    if (type === 'API_ONLY') return t('badgeApiOnly');
    if (type === 'HYBRID') return t('badgeHybrid');
    return t('badgeFullWhiteLabel');
  };

  return (
    <section className="py-20 lg:py-28 bg-white dark:bg-[#07070a] text-zinc-950 dark:text-white border-b border-zinc-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 mb-3">
              <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">
                {t('eyebrow')} · {t('confidentialByDefaultShort')}
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08]">
              {t('homeSectionTitle')}
            </h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {t('homeSectionBody')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/powered-by-tunerportal"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-sm font-semibold text-zinc-950 dark:text-white transition-colors"
            >
              {t('homeCtaSolutions')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/api-integration"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.08] text-sm font-semibold text-zinc-950 dark:text-white transition-colors"
            >
              <Webhook className="w-4 h-4 text-sky-500" />
              {t('ctaExploreApiAutomation')}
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
          {hasLiveAnonymous
            ? liveCards.map((item) => (
                <Link
                  key={item.publicId}
                  href={item.ctaRoute}
                  className="group rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] hover:border-red-500/40 overflow-hidden transition-all hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-zinc-100 dark:bg-[#0c0d12] border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                      <Image
                        src={item.previewImage}
                        alt={badgeText(item.integrationType)}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                    <div className="p-4 space-y-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                        {badgeIcon(item.integrationType)}
                        {badgeText(item.integrationType)}
                      </span>
                      {item.userSizeRange && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white dark:bg-black/40 border border-zinc-200 dark:border-white/10 font-mono text-[10px] font-semibold text-zinc-800 dark:text-zinc-200">
                          <Users className="w-3 h-3 text-red-500 shrink-0" />
                          <span>{t(SIZE_RANGE_KEY[item.userSizeRange])}</span>
                        </div>
                      )}
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                        {item.localizedDescriptions[locale] ||
                          item.description ||
                          t('defaultAnonymousDesc')}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-zinc-200/80 dark:border-white/10 flex items-center justify-between text-[11px] font-semibold text-red-600 dark:text-red-400">
                    <span>{t('homeCtaSolutions')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))
            : ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES.slice(0, 4).map((tpl) => (
                <Link
                  key={tpl.templateId}
                  href={tpl.ctaRoute}
                  className="group rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111116] hover:border-red-500/40 overflow-hidden transition-all hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-zinc-100 dark:bg-[#0c0d12] border-b border-zinc-200 dark:border-white/10 overflow-hidden">
                      <Image
                        src={tpl.previewImage}
                        alt={t(tpl.titleKey)}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                      />
                      <span className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 text-[9px] font-mono font-bold uppercase tracking-wider text-zinc-200">
                        <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                        {t('illustrativeUseCaseBadge')}
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                        {badgeIcon(tpl.integrationType)}
                        {badgeText(tpl.integrationType)}
                      </span>
                      <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white leading-snug">
                        {t(tpl.titleKey)}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                        {t(tpl.descKey)}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-zinc-200/80 dark:border-white/10 flex items-center justify-between text-[11px] font-semibold text-red-600 dark:text-red-400">
                    <span>{t(tpl.ctaKey)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
}
