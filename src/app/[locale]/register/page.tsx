import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, MessageCircle, UserRound } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { CUSTOMER_PORTAL_URL, getWhatsAppUrl } from '@/config/site';
import { buildPageMetadata } from '@/lib/seo';
import { Link } from '@/i18n/routing';
import { ApplyForm } from '@/features/apply/apply-form';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/register',
    title: isDe ? 'Eigenes Tuning-Portal beantragen | TunerPortal' : 'Apply for Your Own Tuning Portal | TunerPortal',
    description: isDe
      ? 'Beantrage dein eigenes White-Label-Tuningportal in drei kurzen Schritten – kostenlos, ohne Einrichtungsgebühr, unter deiner eigenen Domain.'
      : 'Apply for your own white-label tuning portal in three short steps — free, no setup fee, on your own domain.',
  });
}

export default async function RegisterPage() {
  const locale = await getLocale();
  const t = await getTranslations('Apply');
  const whatsappUrl = getWhatsAppUrl(locale);

  return (
    <div className="bg-[#fafafa] dark:bg-[#09090b] min-h-screen">
      <SiteNav />
      <main className="pt-28 pb-20 sm:pt-36">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-14">
          <div>
            <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
              {t('eyebrow')}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white">
              {t('title')}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">{t('lead')}</p>
            {/* Not every visitor wants a portal: end customers go to our own customer portal. */}
            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center">
              <UserRound className="size-5 shrink-0 text-brand" aria-hidden />
              <p className="flex-1 text-sm leading-relaxed text-fg-muted">
                <strong className="text-fg">{t('customerNoteTitle')}</strong> {t('customerNoteBody')}
              </p>
              <a
                href={`${CUSTOMER_PORTAL_URL}/register`}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-fg hover:border-brand sm:self-auto"
              >
                {t('customerNoteAction')}
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
              </a>
            </div>
            <div className="mt-6 rounded-3xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111114] p-6 sm:p-8 shadow-sm">
              <ApplyForm />
            </div>
          </div>

          <aside className="lg:pt-40">
            <div className="mb-6 rounded-3xl border border-line bg-surface p-6 shadow-sm">
              <h2 className="font-display font-bold text-fg">{t('servicesTitle')}</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-fg-muted">
                <li>
                  <strong className="text-fg">{t('servicesManagedTitle')}</strong> {t('servicesManagedBody')}
                </li>
                <li>
                  <strong className="text-fg">{t('servicesApiTitle')}</strong> {t('servicesApiBody')}
                </li>
              </ul>
            </div>
            <div className="rounded-3xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111114] p-6 shadow-sm">
              <h2 className="font-display font-bold text-zinc-950 dark:text-white">{t('asideTitle')}</h2>
              <ol className="mt-5 space-y-4">
                {[t('aside1'), t('aside2'), t('aside3')].map((item, index) => (
                  <li key={item} className="flex gap-3 text-sm">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-red-600/10 text-xs font-bold text-red-600 dark:text-red-400">
                      {index + 1}
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-400">{item}</span>
                  </li>
                ))}
              </ol>
              <Link
                href="/setup-guide"
                className="mt-5 inline-block text-sm font-semibold text-red-600 dark:text-red-400 hover:underline"
              >
                {t('domainGuideLink')} →
              </Link>
              <div className="mt-6 border-t border-zinc-200 dark:border-white/10 pt-5">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{t('asideContact')}</p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-white/15 px-4 py-2.5 text-sm font-semibold text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-500" />
                  WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
