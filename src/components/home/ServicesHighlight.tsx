import { getTranslations } from 'next-intl/server';
import { ArrowRight, Code2, Wrench, type LucideIcon } from 'lucide-react';

import { Link } from '@/i18n/routing';

type Column = {
  key: 'managed' | 'api';
  icon: LucideIcon;
  href: '/pricing' | '/register';
  points: readonly string[];
};

const COLUMNS: Column[] = [
  { key: 'managed', icon: Wrench, href: '/pricing', points: ['p1', 'p2', 'p4'] },
  { key: 'api', icon: Code2, href: '/register', points: ['p1', 'p2', 'p3'] },
];

/**
 * A quiet explanation of two optional extras — Auto-Managed (our team tunes
 * files under the tuner's brand, only if they switch it on) and the API
 * (their own software uses our automatic solution system). Plain text in
 * two columns, no cards or badges; placed late on the page. Theme tokens only.
 */
export async function ServicesHighlight() {
  const t = await getTranslations('HomeServices');
  return (
    <section className="border-b border-line bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-fg-subtle">{t('eyebrow')}</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-fg sm:text-3xl">{t('title')}</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-fg-muted">{t('lead')}</p>

        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-0 md:divide-x md:divide-line rtl:md:divide-x-reverse">
          {COLUMNS.map(({ key, icon: Icon, href, points }, index) => (
            <div key={key} className={index === 0 ? 'md:pe-10' : 'md:ps-10'}>
              <h3 className="flex items-center gap-2 font-semibold text-fg">
                <Icon className="size-4 text-brand" aria-hidden />
                {t(`${key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{t(`${key}.body`)}</p>
              <ul className="mt-4 list-disc space-y-1.5 ps-5 text-sm leading-relaxed text-fg-muted marker:text-fg-subtle">
                {points.map((p) => (
                  <li key={p}>{t(`${key}.${p}`)}</li>
                ))}
              </ul>
              <Link
                href={href}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-fg hover:text-brand"
              >
                {t(`${key}.cta`)}
                <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
