import { getLocale, getTranslations } from 'next-intl/server';
import { KeyRound, Mail, MessageCircle, SearchX } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { SITE_CONFIG, getWhatsAppUrl } from '@/config/site';
import { buildPageMetadata } from '@/lib/seo';
import { PortalFinder } from '@/features/sign-in/portal-finder';
import { Link as PortalLink } from '@/features/portal/navigation';
import { PORTAL_PATHS } from '@/features/portal/auth/constants';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/login',
    title: isDe ? 'Anmelden | TunerPortal' : 'Sign In | TunerPortal',
    description: isDe
      ? 'Melde dich direkt in deinem eigenen Portal an – Admin-Dashboard oder Kundenportal.'
      : 'Sign in directly on your own portal — Admin Dashboard or Customer Portal.',
    noIndex: true,
  });
}

export default async function LoginPage() {
  const locale = await getLocale();
  const t = await getTranslations('SignIn');

  const help = [
    {
      icon: SearchX,
      title: t('helpTeamTitle'),
      body: t('helpTeamBody'),
      whatsapp: getWhatsAppUrl(locale, t('helpTeamWhatsappText')),
    },
    {
      icon: KeyRound,
      title: t('helpPasswordTitle'),
      body: t('helpPasswordBody'),
    },
    {
      icon: Mail,
      title: t('helpCustomerTitle'),
      body: t('helpCustomerBody'),
    },
  ];

  return (
    <div className="bg-[#fafafa] dark:bg-[#09090b] min-h-screen">
      <SiteNav />
      <main className="pt-32 pb-24 sm:pt-40">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="text-center">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white">
              {t('title')}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">{t('lead')}</p>
          </div>
          <div className="mt-10">
            <PortalFinder />
          </div>
          <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            {t('apiAccount')}{' '}
            <PortalLink
              href={PORTAL_PATHS.login}
              className="font-semibold text-zinc-950 dark:text-white hover:text-red-600 dark:hover:text-red-400"
            >
              {t('apiAccountAction')}
            </PortalLink>
          </p>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-20">
          <h2 className="font-display text-center text-2xl font-bold text-zinc-950 dark:text-white">{t('helpTitle')}</h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {help.map((h) => (
              <li
                key={h.title}
                className="flex flex-col rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111114] p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-red-600/10 text-red-600 dark:text-red-400">
                  <h.icon className="w-5 h-5" />
                </span>
                <h3 className="mt-4 font-display font-bold text-zinc-950 dark:text-white">{h.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{h.body}</p>
                {h.whatsapp && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    <a
                      href={h.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-white/15 px-4 py-2 text-sm font-semibold text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-500" />
                      WhatsApp
                    </a>
                    <a
                      href={`mailto:${SITE_CONFIG.supportEmail}`}
                      className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                    >
                      <Mail className="w-4 h-4" />
                      {t('helpEmail')}
                    </a>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
