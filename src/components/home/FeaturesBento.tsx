'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  ArrowUpRight,
  Terminal,
  CreditCard,
  Network,
  FileCode2,
  Users,
  MessageSquare,
  Shield,
  ArrowRight,
  ShoppingBag,
  CheckCircle2,
  Webhook,
  Truck,
  Receipt,
  Store,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { SpotlightCard } from '@/components/ui/DynamicPrimitives';

type CategoryId = 'automation' | 'shop' | 'customer' | 'reseller' | 'whitelabel';
type ShopSubTab = 'credits' | 'shipping' | 'invoice' | 'sourcing';

type FeatureBulletKey =
  | 'catAutomationB1'
  | 'catAutomationB2'
  | 'catAutomationB3'
  | 'catAutomationB4'
  | 'catShopB1'
  | 'catShopB2'
  | 'catShopB3'
  | 'catShopB4'
  | 'catCustomerB1'
  | 'catCustomerB2'
  | 'catCustomerB3'
  | 'catCustomerB4'
  | 'catResellerB1'
  | 'catResellerB2'
  | 'catResellerB3'
  | 'catResellerB4'
  | 'catWhiteLabelB1'
  | 'catWhiteLabelB2'
  | 'catWhiteLabelB3'
  | 'catWhiteLabelB4';

interface CategorySpec {
  id: CategoryId;
  tabKey: 'tabAutomation' | 'tabShop' | 'tabCustomer' | 'tabReseller' | 'tabWhiteLabel';
  titleKey:
    | 'catAutomationTitle'
    | 'catShopTitle'
    | 'catCustomerTitle'
    | 'catResellerTitle'
    | 'catWhiteLabelTitle';
  descKey:
    | 'catAutomationDesc'
    | 'catShopDesc'
    | 'catCustomerDesc'
    | 'catResellerDesc'
    | 'catWhiteLabelDesc';
  bulletKeys: readonly [FeatureBulletKey, FeatureBulletKey, FeatureBulletKey, FeatureBulletKey];
  icon: React.ComponentType<{ className?: string }>;
  primaryImg: string;
  secondaryImg: string;
  primaryHref: React.ComponentProps<typeof Link>['href'];
  badges: readonly string[];
}

const CATEGORIES: readonly CategorySpec[] = [
  {
    id: 'automation',
    tabKey: 'tabAutomation',
    titleKey: 'catAutomationTitle',
    descKey: 'catAutomationDesc',
    bulletKeys: ['catAutomationB1', 'catAutomationB2', 'catAutomationB3', 'catAutomationB4'],
    icon: Terminal,
    primaryImg: '/screenshots/interceptor/dashbord.png',
    secondaryImg: '/screenshots/Dtc_dark.png',
    primaryHref: '/winols-automation',
    badges: ['WinOLS LUA', 'Interceptor', 'DTC · 0.1 CRD', 'CVN · 1 CRD'],
  },
  {
    id: 'shop',
    tabKey: 'tabShop',
    titleKey: 'catShopTitle',
    descKey: 'catShopDesc',
    bulletKeys: ['catShopB1', 'catShopB2', 'catShopB3', 'catShopB4'],
    icon: ShoppingBag,
    primaryImg: '/screenshots/customer-credit-shop.png',
    secondaryImg: '/images/setup-guide/settings_shipping.png',
    primaryHref: '/payment-integration',
    badges: ['Stripe', 'PayPal', 'Mollie', 'EN 16931 · ZUGFeRD / XRechnung'],
  },
  {
    id: 'customer',
    tabKey: 'tabCustomer',
    titleKey: 'catCustomerTitle',
    descKey: 'catCustomerDesc',
    bulletKeys: ['catCustomerB1', 'catCustomerB2', 'catCustomerB3', 'catCustomerB4'],
    icon: MessageSquare,
    primaryImg: '/screenshots/customer-new-file.png',
    secondaryImg: '/screenshots/customer-file-chat.png',
    primaryHref: '/customer-portal',
    badges: ['ECU Auto-Detect', 'OBD-II P-Codes', 'Bosch IDs', '12 Locales · RTL'],
  },
  {
    id: 'reseller',
    tabKey: 'tabReseller',
    titleKey: 'catResellerTitle',
    descKey: 'catResellerDesc',
    bulletKeys: ['catResellerB1', 'catResellerB2', 'catResellerB3', 'catResellerB4'],
    icon: Network,
    primaryImg: '/screenshots/admin-customers.png',
    secondaryImg: '/screenshots/admin-evc-credentials.png',
    primaryHref: '/reseller-management',
    badges: ['KESS3', 'AutoTuner', 'Flex · bFlash · AutoFlasher', 'EVC Reseller API'],
  },
  {
    id: 'whitelabel',
    tabKey: 'tabWhiteLabel',
    titleKey: 'catWhiteLabelTitle',
    descKey: 'catWhiteLabelDesc',
    bulletKeys: ['catWhiteLabelB1', 'catWhiteLabelB2', 'catWhiteLabelB3', 'catWhiteLabelB4'],
    icon: Shield,
    primaryImg: '/screenshots/admin-branding.png',
    secondaryImg: '/screenshots/admin-roles.png',
    primaryHref: '/admin-dashboard',
    badges: ['HTTPS / SSL', 'SMTP', 'REST API · Webhooks', 'EU GDPR'],
  },
];

const SHOP_SUBVIEWS: Record<
  ShopSubTab,
  {
    labelKey: 'shopTabCredits' | 'shopTabShipping' | 'shopTabInvoice' | 'shopTabSourcing';
    icon: React.ComponentType<{ className?: string }>;
    primary: string;
    secondary: string;
  }
> = {
  credits: {
    labelKey: 'shopTabCredits',
    icon: ShoppingBag,
    primary: '/screenshots/customer-credit-shop.png',
    secondary: '/images/setup-guide/settings_shipping.png',
  },
  shipping: {
    labelKey: 'shopTabShipping',
    icon: Truck,
    primary: '/images/setup-guide/settings_shipping.png',
    secondary: '/screenshots/customer-credit-shop.png',
  },
  invoice: {
    labelKey: 'shopTabInvoice',
    icon: Receipt,
    primary: '/screenshots/admin-invoice.png',
    secondary: '/screenshots/customer-credit-shop.png',
  },
  sourcing: {
    labelKey: 'shopTabSourcing',
    icon: Store,
    primary: '/screenshots/admin-file-services.png',
    secondary: '/screenshots/admin-evc-credentials.png',
  },
};

export function FeaturesBento() {
  const t = useTranslations('HomeV2.features');
  const [activeCat, setActiveCat] = useState<CategoryId>('shop');
  const [shopSubTab, setShopSubTab] = useState<ShopSubTab>('credits');

  const current = CATEGORIES.find((c) => c.id === activeCat) || CATEGORIES[0];
  const CurrentIcon = current.icon;

  const displayedPrimary =
    activeCat === 'shop' ? SHOP_SUBVIEWS[shopSubTab].primary : current.primaryImg;
  const displayedSecondary =
    activeCat === 'shop' ? SHOP_SUBVIEWS[shopSubTab].secondary : current.secondaryImg;

  // All key SEO internal links preserved in SSR-rendered HTML below the explorer
  const seoDeepLinks: readonly {
    href: React.ComponentProps<typeof Link>['href'];
    icon: React.ComponentType<{ className?: string }>;
    label: string;
  }[] = [
    {
      href: '/winols-automation',
      icon: Terminal,
      label: 'WinOLS Automation & LUA',
    },
    {
      href: '/payment-integration',
      icon: CreditCard,
      label: 'Stripe · PayPal · Mollie & E-Invoice',
    },
    {
      href: '/evc-reseller-portal',
      icon: Network,
      label: 'EVC Reseller API',
    },
    {
      href: '/ecu-file-service',
      icon: FileCode2,
      label: 'ECU File Service Workflow',
    },
    {
      href: '/reseller-management',
      icon: Users,
      label: 'Reseller & Dealer Management',
    },
    {
      href: '/ai-tuning-portal',
      icon: MessageSquare,
      label: 'File Chat, Tickets & AI',
    },
    {
      href: '/admin-dashboard',
      icon: Shield,
      label: 'Admin Dashboard & Roles',
    },
    {
      href: '/api-integration',
      icon: Webhook,
      label: 'REST API, Webhooks & Slave Tools',
    },
  ];

  return (
    <section
      id="platform-features"
      className="py-20 lg:py-28 bg-[#fafafa] dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3.5">
              <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400 shrink-0 whitespace-nowrap">
                04 /
              </span>
              <span className="h-px w-8 bg-zinc-300 dark:bg-white/20 shrink-0" />
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-300">
                {t('eyebrow')}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.06]">
              {t('title')}
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {t('subtitle')}
            </p>
          </div>
          <Link
            href="/features"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/15 text-sm font-semibold text-zinc-950 dark:text-white hover:border-red-500/40 transition-colors shrink-0 self-start lg:self-auto"
          >
            {t('ctaAll')}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label={t('eyebrow')}
          className="flex flex-wrap gap-2 mb-7"
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isAct = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                id={`feat-tab-${cat.id}`}
                type="button"
                role="tab"
                aria-selected={isAct}
                aria-controls="feat-tabpanel"
                onClick={() => setActiveCat(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  isAct
                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white shadow-md'
                    : 'bg-white dark:bg-[#121217] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/15 hover:border-red-500/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t(cat.tabKey)}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Feature Stage */}
        <SpotlightCard className="rounded-3xl bg-white dark:bg-[#101016] border border-zinc-200 dark:border-white/15 p-6 sm:p-8 lg:p-10 shadow-xl shadow-black/[0.04] dark:shadow-black/50 mb-8">
          <div
            id="feat-tabpanel"
            role="tabpanel"
            aria-labelledby={`feat-tab-${current.id}`}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10"
          >
            {/* Left Copy & Verified Capability Bullets */}
            <div className="lg:col-span-5 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-600/10 text-red-700 dark:text-red-400 font-mono text-[11px] font-bold uppercase tracking-wider">
                  <CurrentIcon className="w-3.5 h-3.5" />
                  {t(current.tabKey)}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-700 dark:text-zinc-300 px-2 py-1 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/15">
                  {t('previewBadge')}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white leading-snug">
                {t(current.titleKey)}
              </h3>

              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {t(current.descKey)}
              </p>

              <ul className="space-y-2.5">
                {current.bulletKeys.map((bKey) => (
                  <li
                    key={bKey}
                    className="flex items-start gap-2.5 text-sm text-zinc-800 dark:text-zinc-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{t(bKey)}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {current.badges.map((badge) => (
                  <span
                    key={badge}
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/15 font-mono text-[11px] text-zinc-800 dark:text-zinc-200"
                  >
                    {badge}
                  </span>
                ))}
              </div>

              <div className="pt-2">
                <Link
                  href={current.primaryHref}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline"
                >
                  {t('ctaAll')}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>

            {/* Right Real-Product Visual Composition (+ Clickable Shop Detail Sub-Tabs!) */}
            <div className="lg:col-span-7 space-y-3">
              {activeCat === 'shop' && (
                <div className="flex flex-wrap gap-1.5">
                  {(['credits', 'shipping', 'invoice', 'sourcing'] as const).map((sub) => {
                    const SubIcon = SHOP_SUBVIEWS[sub].icon;
                    const isSub = shopSubTab === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        aria-pressed={isSub}
                        onClick={() => setShopSubTab(sub)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                          isSub
                            ? 'bg-red-600 text-white border-red-500 shadow-sm'
                            : 'bg-zinc-50 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/15 hover:border-red-500/40'
                        }`}
                      >
                        <SubIcon className="w-3.5 h-3.5" />
                        <span>{t(SHOP_SUBVIEWS[sub].labelKey)}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="relative pb-6 sm:pb-10">
                <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/15 bg-black shadow-2xl">
                  <div className="h-8 px-3.5 bg-[#15151c] border-b border-white/10 flex items-center justify-between text-[10px] font-mono text-zinc-300">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-white/20" />
                      <span className="w-2 h-2 rounded-full bg-white/20" />
                      <span className="w-2 h-2 rounded-full bg-white/20" />
                    </div>
                    <span className="uppercase tracking-wider">{t('previewBadge')}</span>
                  </div>
                  <div className="relative aspect-[16/10] bg-black">
                    <Image
                      key={displayedPrimary}
                      src={displayedPrimary}
                      alt={t(current.titleKey)}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover object-top"
                    />
                  </div>
                </div>

                {/* Secondary Peeking Detail Card */}
                <div className="hidden sm:block absolute -bottom-1 end-3 w-56 lg:w-64 rounded-xl overflow-hidden border border-zinc-300 dark:border-white/20 bg-black shadow-2xl">
                  <div className="relative aspect-[16/10]">
                    <Image
                      key={displayedSecondary}
                      src={displayedSecondary}
                      alt={`${t(current.tabKey)} detail view`}
                      fill
                      sizes="260px"
                      className="object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {activeCat === 'shop' && (
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed pt-1">
                  {t('shopNotePhysical')}
                </p>
              )}
            </div>
          </div>
        </SpotlightCard>

        {/* Compact SSR-Indexed Deep-Link Matrix (Preserves 100% of Internal SEO Links & Crawlability) */}
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-300 mb-3">
            {t('deepLinksLabel')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {seoDeepLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={String(item.href)}
                  href={item.href}
                  className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white dark:bg-[#121217] border border-zinc-200 dark:border-white/15 hover:border-red-500/45 transition-all"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white truncate">
                      {item.label}
                    </span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-zinc-500 dark:text-zinc-400 group-hover:text-red-500 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
