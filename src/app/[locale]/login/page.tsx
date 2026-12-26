import { getLocale, getTranslations } from 'next-intl/server';
import { Globe, KeyRound, Mail, MessageCircle, SearchX, UserRound } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { CUSTOMER_PORTAL_URL, SITE_CONFIG, getWhatsAppUrl } from '@/config/site';
import { buildPageMetadata } from '@/lib/seo';
import { Link as PortalLink, redirect, type Locale } from '@/features/portal/navigation';
import { PORTAL_PATHS } from '@/features/portal/auth/constants';
import { getPortalSession } from '@/features/portal/auth/session';
import { AuthCard } from '@/features/portal/components/auth-card';
import { LoginForm } from '@/features/portal/components/login-form';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Portal' });
  return buildPageMetadata({
    locale,
    path: '/login',
    title: `${t('metaLoginTitle')} | TunerPortal`,
    description: t('login.lead'),
    noIndex: true,
  });
}

/**
 * The one sign-in page: accounts without their own domain sign in here;
 * tenants with a domain (and their customers) find their own portal below.
 */
export default async function LoginPage() {
  const locale = await getLocale();
  if (await getPortalSession()) {
    return redirect({ href: PORTAL_PATHS.dashboard, locale: locale as Locale });
  }
  const t = await getTranslations('SignIn');
  const tp = await getTranslations('Portal');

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
    <div className="bg-[#fafafa] dark:bg-[#09090b] min-h-screen text-fg">
      <SiteNav />
      <main>
        <AuthCard
          badge={tp('badge')}
          title={tp('login.title')}
          lead={tp('login.lead')}
          footer={
            <p>
              {tp('login.noAccount')}{' '}
              <PortalLink href="/register" className="font-semibold text-fg hover:text-brand">
                {tp('login.register')}
              </PortalLink>
            </p>
          }
        >
          <LoginForm />
        </AuthCard>

        <div className="mx-auto grid max-w-3xl gap-4 px-4 sm:px-6 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <p className="flex items-center gap-2 font-semibold text-fg">
              <UserRound className="size-4 text-brand" aria-hidden />
              {t('customerTitle')}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{t('customerBody')}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`${CUSTOMER_PORTAL_URL}/register`}
                className="inline-flex items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
              >
                {t('customerRegister')}
              </a>
              <a
                href={`${CUSTOMER_PORTAL_URL}/login`}
                className="inline-flex items-center rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-fg hover:border-brand"
              >
                {t('customerLogin')}
              </a>
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5">
            <p className="flex items-center gap-2 font-semibold text-fg">
              <Globe className="size-4 text-brand" aria-hidden />
              {t('ownPortalTitle')}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{t('ownPortalBody')}</p>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-20 pb-24">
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
