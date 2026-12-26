'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from '@/i18n/routing';
import Image from 'next/image';
import {
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  Layers,
  Globe,
  UserCheck,
  Shield,
  FileCode2,
  Cpu,
  Sparkles,
  Users,
  CreditCard,
  Webhook,
  BookOpen,
  PlayCircle,
  Briefcase,
  FileText,
  HelpCircle,
  Mail,
  Headphones,
  Wrench,
  Store,
  Building2,
  Award,
  Network,
  Terminal,
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import { trackEvent } from '@/lib/analytics';

const CLOSE_DELAY = 160;

type NavItem = {
  href: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_COPY: Record<
  string,
  {
    product: string;
    solutions: string;
    integrations: string;
    resources: string;
    pricing: string;
    login: string;
    createPortal: string;
  }
> = {
  de: {
    product: 'Produkt',
    solutions: 'Lösungen',
    integrations: 'Integrationen',
    resources: 'Ressourcen',
    pricing: 'Preise',
    login: 'Login',
    createPortal: 'Kostenloses Portal erstellen',
  },
  fr: {
    product: 'Produit',
    solutions: 'Solutions',
    integrations: 'Intégrations',
    resources: 'Ressources',
    pricing: 'Tarifs',
    login: 'Connexion',
    createPortal: 'Créer un portail gratuit',
  },
  es: {
    product: 'Producto',
    solutions: 'Soluciones',
    integrations: 'Integraciones',
    resources: 'Recursos',
    pricing: 'Precios',
    login: 'Iniciar sesión',
    createPortal: 'Crear portal gratis',
  },
  it: {
    product: 'Prodotto',
    solutions: 'Soluzioni',
    integrations: 'Integrazioni',
    resources: 'Risorse',
    pricing: 'Prezzi',
    login: 'Accedi',
    createPortal: 'Crea portale gratuito',
  },
  nl: {
    product: 'Product',
    solutions: 'Oplossingen',
    integrations: 'Integraties',
    resources: 'Bronnen',
    pricing: 'Prijzen',
    login: 'Inloggen',
    createPortal: 'Gratis portaal maken',
  },
  pt: {
    product: 'Produto',
    solutions: 'Soluções',
    integrations: 'Integrações',
    resources: 'Recursos',
    pricing: 'Preços',
    login: 'Entrar',
    createPortal: 'Criar portal grátis',
  },
  no: {
    product: 'Produkt',
    solutions: 'Løsninger',
    integrations: 'Integrasjoner',
    resources: 'Ressurser',
    pricing: 'Priser',
    login: 'Logg inn',
    createPortal: 'Opprett gratis portal',
  },
  sv: {
    product: 'Produkt',
    solutions: 'Lösningar',
    integrations: 'Integrationer',
    resources: 'Resurser',
    pricing: 'Priser',
    login: 'Logga in',
    createPortal: 'Skapa gratis portal',
  },
  ru: {
    product: 'Продукт',
    solutions: 'Решения',
    integrations: 'Интеграции',
    resources: 'Ресурсы',
    pricing: 'Цены',
    login: 'Войти',
    createPortal: 'Создать портал бесплатно',
  },
  ar: {
    product: 'المنتج',
    solutions: 'الحلول',
    integrations: 'التكاملات',
    resources: 'الموارد',
    pricing: 'الأسعار',
    login: 'تسجيل الدخول',
    createPortal: 'أنشئ بوابتك مجانًا',
  },
  zh: {
    product: '产品',
    solutions: '解决方案',
    integrations: '集成',
    resources: '资源',
    pricing: '价格',
    login: '登录',
    createPortal: '免费创建门户',
  },
  en: {
    product: 'Product',
    solutions: 'Solutions',
    integrations: 'Integrations',
    resources: 'Resources',
    pricing: 'Pricing',
    login: 'Login',
    createPortal: 'Create Free Portal',
  },
};

export function SiteNav() {
  const locale = useLocale();
  const labels = NAV_COPY[locale] || NAV_COPY.en;
  const isDe = locale === 'de';

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>('product');
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const openMenu = useCallback(
    (name: string) => {
      clearCloseTimer();
      setOpenDropdown(name);
    },
    [clearCloseTimer]
  );

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setOpenDropdown(null), CLOSE_DELAY);
  }, [clearCloseTimer]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  const productItems: NavItem[] = [
    {
      href: '/tuning-portal-software',
      label: isDe ? 'Plattform-Übersicht' : 'Platform Overview',
      desc: isDe ? 'Komplette White-Label-Architektur im Überblick.' : 'Complete white-label ECU portal architecture.',
      icon: Layers,
    },
    {
      href: '/features',
      label: isDe ? 'Alle Funktionen' : 'All Features',
      desc: isDe ? 'Jedes Modul für Kundenportal & Admin-Bereich.' : 'Every module for customer portal and admin.',
      icon: LayoutDashboard,
    },
    {
      href: '/white-label-tuning-portal',
      label: 'White Label Portal',
      desc: isDe ? 'Deine Domain, dein Logo, deine Farben, deine Preise.' : 'Your domain, brand, colors, and pricing.',
      icon: Globe,
    },
    {
      href: '/customer-portal',
      label: isDe ? 'Kundenportal' : 'Customer Portal',
      desc: isDe ? 'Dateiupload, Auto-Erkennung, Credits & Downloads.' : 'ECU upload, auto-detection, credits & downloads.',
      icon: UserCheck,
    },
    {
      href: '/admin-dashboard',
      label: 'Admin Dashboard',
      desc: isDe ? 'Aufträge, Kunden, Preise, Team & Berichte.' : 'Orders, customers, pricing, team & analytics.',
      icon: Shield,
    },
    {
      href: '/ecu-file-service',
      label: 'ECU File Service',
      desc: isDe ? 'Strukturierter Fileservice-Workflow Ende-zu-Ende.' : 'Structured end-to-end ECU file workflow.',
      icon: FileCode2,
    },
    {
      href: '/automated-file-service',
      label: isDe ? 'Automatisierung' : 'Automation',
      desc: isDe ? 'Automatische Dateierkennung, Matching & Auslieferung.' : 'Automatic recognition, matching & delivery.',
      icon: Cpu,
    },
    {
      href: '/ai-tuning-portal',
      label: isDe ? 'KI-Funktionen' : 'AI Features',
      desc: isDe ? 'KI-Dateianalyse, Matching & Kundenassistent.' : 'AI file analysis, matching & support assistant.',
      icon: Sparkles,
    },
    {
      href: '/reseller-management',
      label: 'Reseller Management',
      desc: isDe ? 'Händler, Preisgruppen, Rabatte & Kontingente.' : 'Dealers, custom pricing groups & balances.',
      icon: Users,
    },
    {
      href: '/payment-integration',
      label: isDe ? 'Zahlungsintegration' : 'Payment Integration',
      desc: isDe ? 'Stripe, PayPal & Mollie direkt auf dein Konto.' : 'Stripe, PayPal & Mollie straight to your account.',
      icon: CreditCard,
    },
    {
      href: '/api-integration',
      label: 'API Integration',
      desc: isDe ? 'Offene Schnittstellen für Tools, ERP & Shops.' : 'Connect slave tools, ERPs & external workflows.',
      icon: Webhook,
    },
    {
      href: '/dyno-configurator',
      label: isDe ? 'Dyno Konfigurator (Gratis API)' : 'Dyno Configurator (Free API)',
      desc: isDe ? '165+ Marken, eigene Farben & Preise – kostenlos per API.' : '165+ makes, custom colors & prices — free via API.',
      icon: Sparkles,
    },
  ];

  const solutionItems: NavItem[] = [
    {
      href: '/start-tuning-business',
      label: isDe ? 'Für Einsteiger' : 'For Beginners',
      desc: isDe ? 'Starte deinen Fileservice ohne eigene Entwicklung.' : 'Launch without coding or upfront dev costs.',
      icon: Award,
    },
    {
      href: '/create-your-own-file-service',
      label: isDe ? 'Für Profi-Tuner' : 'For Professional Tuners',
      desc: isDe ? 'Ersetze WhatsApp & Excel durch ein eigenes Portal.' : 'Replace WhatsApp & manual invoicing at scale.',
      icon: Wrench,
    },
    {
      href: '/auto-managed-file-service',
      label: isDe ? 'Für Werkstätten' : 'For Workshops',
      desc: isDe ? 'Eigenes Branding mit Auto-Managed-Unterstützung.' : 'Your own brand backed by Auto Managed support.',
      icon: Building2,
    },
    {
      href: '/ecu-file-service',
      label: isDe ? 'Für Fileservice-Anbieter' : 'For File Service Providers',
      desc: isDe ? 'Zentrale Auftrags-, Kunden- & Rechnungsverwaltung.' : 'Centralized orders, billing & file management.',
      icon: FileCode2,
    },
    {
      href: '/winols-automation',
      label: isDe ? 'Für WinOLS-Nutzer' : 'For WinOLS Users',
      desc: isDe ? 'Verbinde deine lokale WinOLS-Datenbank per LUA.' : 'Connect your local WinOLS database via LUA.',
      icon: Terminal,
    },
    {
      href: '/evc-reseller-portal',
      label: isDe ? 'Für EVC-Reseller' : 'For EVC Resellers',
      desc: isDe ? 'Verkaufe EVC-Pakete direkt im eigenen Kundenportal.' : 'Sell EVC packages inside your branded portal.',
      icon: Network,
    },
    {
      href: '/tuning-dealer-portal',
      label: isDe ? 'Für Händlernetzwerke' : 'For Dealer Networks',
      desc: isDe ? 'Slave-Tools, Händlerpreise & weltweite Partner.' : 'Slave tools, dealer tiers & global partners.',
      icon: Users,
    },
    {
      href: '/tuning-file-marketplace',
      label: isDe ? 'Für Tuning-Unternehmen' : 'For Tuning Companies',
      desc: isDe ? 'Eigene Files + Marketplace flexibel kombinieren.' : 'Combine your own files with Marketplace demand.',
      icon: Store,
    },
  ];

  const integrationItems: NavItem[] = [
    {
      href: '/winols-automation',
      label: 'WinOLS',
      desc: isDe ? 'Direkte Anbindung an deine lokale WinOLS-Umgebung.' : 'Direct connection to your local WinOLS workflow.',
      icon: Terminal,
    },
    {
      href: '/winols-lua-plugin',
      label: 'WinOLS LUA',
      desc: isDe ? 'WinOLS Interceptor & automatisierte LUA-Skripte.' : 'WinOLS Interceptor & automated LUA scripts.',
      icon: Cpu,
    },
    {
      href: '/evc-reseller-portal',
      label: 'EVC Reseller',
      desc: isDe ? 'EVC-Reseller-API & automatische Paket-Gutschrift.' : 'EVC Reseller API & automated package credits.',
      icon: Network,
    },
    {
      href: '/payment-integration',
      label: isDe ? 'Zahlungsanbieter' : 'Payment Providers',
      desc: isDe ? 'Stripe, PayPal, Mollie & automatische PDF-Rechnungen.' : 'Stripe, PayPal, Mollie & automated invoicing.',
      icon: CreditCard,
    },
    {
      href: '/tuning-file-marketplace',
      label: 'Marketplace',
      desc: isDe ? 'Einzelne Lösungen bedarfsgerecht zukaufen.' : 'Purchase individual solutions on demand.',
      icon: Store,
    },
    {
      href: '/api-integration',
      label: 'API',
      desc: isDe ? 'Automatisierung, Slave-Geräte & Webhooks.' : 'Automation, slave tools & system integrations.',
      icon: Webhook,
    },
    {
      href: '/powered-by-tunerportal',
      label: 'Powered by TunerPortal',
      desc: isDe ? 'Kundenreferenzen, White-Label-Portale & API-Partner.' : 'Customer showcase, white-label portals & API integrations.',
      icon: Award,
    },
  ];

  const resourceItems: NavItem[] = [
    {
      href: '/setup-guide',
      label: isDe ? 'Einrichtungsanleitung' : 'Setup Guide',
      desc: isDe ? 'Schritt-für-Schritt durch Domain & Admin-Setup.' : 'Step-by-step domain & admin configuration.',
      icon: BookOpen,
    },
    {
      href: '/winols-interceptor',
      label: isDe ? 'Dokumentation (Interceptor)' : 'Documentation',
      desc: isDe ? 'Technisches Handbuch für WinOLS Interceptor & Setup.' : 'Technical manual for WinOLS Interceptor & setup.',
      icon: FileText,
    },
    {
      href: '/demo',
      label: isDe ? 'Video-Tutorials & Live Demo' : 'Video Tutorials & Live Demo',
      desc: isDe ? 'Echte Produktansichten & geführter Überblick.' : 'Real product walkthroughs & portal preview.',
      icon: PlayCircle,
    },
    {
      href: '/case-studies/ecufile',
      label: isDe ? 'Case Studies (ECUFile.eu)' : 'Case Studies (ECUFile.eu)',
      desc: isDe ? 'Unser eigenes Live-Referenzportal im Detail.' : 'Explore our own live operational portal.',
      icon: Briefcase,
    },
    {
      href: '/blog',
      label: 'Blog',
      desc: isDe ? 'Fachartikel zu ECU-Fileservice, WinOLS & Skalierung.' : 'Guides on ECU file services, WinOLS & growth.',
      icon: FileText,
    },
    {
      href: '/faq',
      label: 'FAQ',
      desc: isDe ? 'Klare Antworten zu Setup, Kosten, Domain & Daten.' : 'Direct answers on setup, pricing, domains & data.',
      icon: HelpCircle,
    },
    {
      href: '/contact',
      label: isDe ? 'Kontakt' : 'Contact',
      desc: isDe ? 'Direkter Kontakt per WhatsApp, E-Mail oder Anfrage.' : 'Reach our team via WhatsApp, email or form.',
      icon: Mail,
    },
    {
      href: '/contact',
      label: 'Support',
      desc: isDe ? 'Persönliche Hilfe bei Domain, DNS & Einrichtung.' : 'Direct assistance with DNS, domains & onboarding.',
      icon: Headphones,
    },
  ];

  const menus = [
    { key: 'product', label: labels.product, items: productItems, cols: 'grid-cols-2 w-[620px]' },
    { key: 'solutions', label: labels.solutions, items: solutionItems, cols: 'grid-cols-2 w-[580px]' },
    { key: 'integrations', label: labels.integrations, items: integrationItems, cols: 'grid-cols-2 w-[540px]' },
    { key: 'resources', label: labels.resources, items: resourceItems, cols: 'grid-cols-2 w-[560px]' },
  ];

  return (
    <header
      ref={navRef}
      className={`w-full sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 dark:bg-[#070709]/90 backdrop-blur-2xl border-b border-zinc-200/90 dark:border-white/10 shadow-sm shadow-black/5 dark:shadow-black/40'
          : 'bg-white/75 dark:bg-[#060608]/80 backdrop-blur-xl border-b border-zinc-200/60 dark:border-white/[0.07]'
      }`}
    >
      <nav
        aria-label="Main navigation"
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-all duration-300 ${
          scrolled ? 'h-14 lg:h-16' : 'h-16 lg:h-[72px]'
        }`}
      >
        {/* Brand Logo (preserved) */}
        <Link href="/" className="flex items-center shrink-0 focus:outline-none">
          {/* White "TUNER" for dark backgrounds, dark "TUNER" for light ones. */}
          <Image
            src="/logo-light.png"
            alt="TunerPortal"
            width={160}
            height={36}
            style={{ width: 'auto', height: '32px' }}
            className="object-contain dark:hidden"
            priority
          />
          <Image
            src="/logo.png"
            alt="TunerPortal"
            width={160}
            height={36}
            style={{ width: 'auto', height: '32px' }}
            className="hidden object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)] dark:block"
            priority
          />
        </Link>

        {/* Desktop Mega Navigation */}
        <div className="hidden lg:flex items-center gap-1">
          {menus.map(({ key, label, items, cols }) => {
            const isOpen = openDropdown === key;
            return (
              <div
                key={key}
                className="relative"
                onMouseEnter={() => openMenu(key)}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(isOpen ? null : key)}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isOpen
                      ? 'text-zinc-950 dark:text-white bg-zinc-100 dark:bg-white/10'
                      : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100/70 dark:hover:bg-white/5'
                  }`}
                >
                  {label}
                  <ChevronDown
                    className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`absolute top-full start-1/2 -translate-x-1/2 rtl:translate-x-1/2 pt-2.5 z-50 transition-all duration-150 origin-top ${
                    isOpen
                      ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                      : 'opacity-0 -translate-y-1 scale-[0.98] pointer-events-none'
                  }`}
                >
                  <div
                    className={`grid ${cols} gap-1 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl shadow-2xl shadow-black/10 dark:shadow-black/60 p-2.5`}
                  >
                    {items.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={`${key}-${idx}-${item.href}`}
                          href={item.href as any}
                          onClick={() => {
                            setOpenDropdown(null);
                            if (item.href === '/winols-automation' || item.href === '/winols-lua-plugin') {
                              trackEvent('winols_integration_view', { locale, location: 'nav' });
                            } else if (item.href === '/evc-reseller-portal') {
                              trackEvent('evc_reseller_view', { locale, location: 'nav' });
                            } else if (item.href === '/demo') {
                              trackEvent('demo_open', { locale, location: 'nav' });
                            } else if (item.href === '/setup-guide') {
                              trackEvent('setup_guide_view', { locale, location: 'nav' });
                            }
                          }}
                          className="group flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
                        >
                          <span className="mt-0.5 w-8 h-8 shrink-0 rounded-lg bg-zinc-100 dark:bg-white/5 text-zinc-700 dark:text-zinc-300 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center transition-colors">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-zinc-900 dark:text-white leading-tight">
                              {item.label}
                            </span>
                            <span className="block text-xs text-zinc-500 dark:text-zinc-400 leading-snug mt-0.5">
                              {item.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          <Link
            href="/pricing"
            onClick={() => trackEvent('pricing_view', { locale, location: 'nav' })}
            className="px-3 py-2 rounded-lg text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100/70 dark:hover:bg-white/5 transition-colors"
          >
            {labels.pricing}
          </Link>
        </div>

        {/* Desktop Right Utilities & Primary CTA */}
        <div className="hidden lg:flex items-center gap-2.5">
          <ThemeToggle />
          <LanguageSwitcher />
          <Link
            href="/login"
            className="px-3 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors"
          >
            {labels.login}
          </Link>
          <Link
            href="/register"
            onClick={() => trackEvent('sign_up_start', { locale, location: 'nav_cta' })}
            className="inline-flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition-colors shadow-sm"
          >
            {labels.createPortal}
          </Link>
        </div>

        {/* Mobile Quick CTA + Menu Toggle (immediate registration access on mobile) */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/register"
            onClick={() => trackEvent('sign_up_start', { locale, location: 'mobile_header' })}
            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
          >
            {isDe ? 'Kostenlos starten' : 'Start Free'}
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="p-2 rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090b] max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="px-4 py-4 space-y-2 pb-24">
            {menus.map(({ key, label, items }) => {
              const expanded = mobileSection === key;
              return (
                <div key={key} className="border-b border-zinc-100 dark:border-white/5 pb-2">
                  <button
                    type="button"
                    onClick={() => setMobileSection(expanded ? null : key)}
                    className="w-full flex items-center justify-between py-2.5 text-sm font-semibold text-zinc-900 dark:text-white"
                  >
                    <span>{label}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 transition-transform ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="grid grid-cols-1 gap-1 pt-1 pb-2 ps-2">
                      {items.map((item, idx) => (
                        <Link
                          key={`m-${key}-${idx}-${item.href}`}
                          href={item.href as any}
                          onClick={() => setMobileOpen(false)}
                          className="flex flex-col py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-white/5"
                        >
                          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {item.label}
                          </span>
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            {item.desc}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="block py-3 text-sm font-semibold text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-white/5"
            >
              {labels.pricing}
            </Link>

            <div className="py-3 flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-500">
                {isDe ? 'Sprache' : 'Language'}
              </span>
              <LanguageSwitcher />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="text-center py-3 rounded-lg border border-zinc-200 dark:border-white/15 text-sm font-semibold text-zinc-900 dark:text-white"
              >
                {labels.login}
              </Link>
              <Link
                href="/register"
                onClick={() => {
                  setMobileOpen(false);
                  trackEvent('sign_up_start', { locale, location: 'mobile_drawer' });
                }}
                className="text-center py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
              >
                {labels.createPortal}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
