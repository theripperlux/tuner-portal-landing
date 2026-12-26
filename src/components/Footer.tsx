'use client';

import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { ArrowRight, Mail, MessageCircle, ShieldCheck, Globe } from 'lucide-react';
import { useLocale } from 'next-intl';
import { SITE_CONFIG, getWhatsAppUrl } from '@/config/site';
import { openCookieSettings } from '@/components/GlobalConversionComponents';
import { trackEvent } from '@/lib/analytics';

export function Footer() {
  const locale = useLocale();
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);

  return (
    <footer className="bg-white dark:bg-[#09090b] border-t border-zinc-200 dark:border-white/10 pt-16 pb-10 text-zinc-600 dark:text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-zinc-200/80 dark:border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/logo-light.png"
                alt="TunerPortal"
                width={156}
                height={34}
                style={{ width: 'auto', height: '30px' }}
                className="object-contain dark:hidden"
              />
              <Image
                src="/logo.png"
                alt="TunerPortal"
                width={156}
                height={34}
                style={{ width: 'auto', height: '30px' }}
                className="hidden object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)] dark:block"
              />
            </Link>

            <p className="text-xs font-mono uppercase tracking-[0.16em] text-zinc-900 dark:text-zinc-200 font-semibold">
              {SITE_CONFIG.tagline}
            </p>

            <p className="text-sm leading-relaxed max-w-sm">
              {isDe
                ? 'White-Label ECU-Fileservice-Software für Tuning-Unternehmen, Werkstätten, WinOLS-Nutzer und EVC-Reseller. Kostenlose Einrichtung, eigene Domain, weltweite Skalierung.'
                : 'White-label ECU file service software for tuning businesses, workshops, WinOLS users, and EVC resellers. Free setup, your own domain, built for worldwide scale.'}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { locale, location: 'footer' })}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-100 dark:bg-white/5 hover:bg-[#25D366]/15 hover:text-[#15803d] dark:hover:text-[#4ade80] border border-zinc-200 dark:border-white/10 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                WhatsApp: {SITE_CONFIG.whatsappDisplay}
              </a>
              <a
                href={`mailto:${SITE_CONFIG.supportEmail}`}
                onClick={() => trackEvent('contact_click', { locale, location: 'footer_email' })}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200/70 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/10 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-red-600" />
                {SITE_CONFIG.supportEmail}
              </a>
            </div>
          </div>

          {/* Product */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-white mb-4">
              {isDe ? 'Produkt' : 'Product'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/features" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'Alle Funktionen' : 'All Features'}</Link></li>
              <li><Link href="/white-label-tuning-portal" className="hover:text-zinc-950 dark:hover:text-white transition-colors">White Label Portal</Link></li>
              <li><Link href="/customer-portal" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'Kundenportal' : 'Customer Portal'}</Link></li>
              <li><Link href="/admin-dashboard" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Admin Dashboard</Link></li>
              <li><Link href="/ecu-file-service" className="hover:text-zinc-950 dark:hover:text-white transition-colors">ECU File Service</Link></li>
              <li><Link href="/reseller-management" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Reseller Management</Link></li>
              <li><Link href="/pricing" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'Preise & Credits' : 'Pricing & Credits'}</Link></li>
            </ul>
          </div>

          {/* Integrations & Solutions */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-white mb-4">
              {isDe ? 'Integrationen' : 'Integrations'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/winols-automation" className="hover:text-zinc-950 dark:hover:text-white transition-colors">WinOLS Automation</Link></li>
              <li><Link href="/winols-lua-plugin" className="hover:text-zinc-950 dark:hover:text-white transition-colors">WinOLS LUA Plugin</Link></li>
              <li><Link href="/evc-reseller-portal" className="hover:text-zinc-950 dark:hover:text-white transition-colors">EVC Reseller Portal</Link></li>
              <li><Link href="/payment-integration" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Stripe, PayPal & Mollie</Link></li>
              <li><Link href="/tuning-file-marketplace" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Marketplace</Link></li>
              <li><Link href="/auto-managed-file-service" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Auto Managed</Link></li>
              <li><Link href="/api-integration" className="hover:text-zinc-950 dark:hover:text-white transition-colors">API Integration</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-white mb-4">
              {isDe ? 'Ressourcen' : 'Resources'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/setup-guide" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'Einrichtungsanleitung' : 'Setup Guide'}</Link></li>
              <li><Link href="/powered-by-tunerportal" className="hover:text-zinc-950 dark:hover:text-white transition-colors font-medium text-zinc-900 dark:text-zinc-200">Powered by TunerPortal</Link></li>
              <li><Link href="/demo" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Live Demo</Link></li>
              <li><Link href="/dyno-configurator" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'Dyno Konfigurator (API)' : 'Dyno Configurator (API)'}</Link></li>
              <li>
                <a href="https://portal.ecufile.eu" target="_blank" rel="noopener noreferrer" className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
                  {isDe ? 'Testportal: portal.ecufile.eu ↗' : 'Test Portal: portal.ecufile.eu ↗'}
                </a>
              </li>
              <li><Link href="/case-studies/ecufile" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Partner: www.ecufile.eu</Link></li>
              <li>
                <a href="https://www.deepxclusive.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                  Partner: www.Deepxclusive.com ↗
                </a>
              </li>
              <li>
                <a href="https://www.tunerfiles.eu" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                  Partner: www.tunerfiles.eu ↗
                </a>
              </li>
              <li><Link href="/blog" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Blog & Guides</Link></li>
              <li><Link href="/faq" className="hover:text-zinc-950 dark:hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'Kontakt & Support' : 'Contact & Support'}</Link></li>
            </ul>
          </div>

          {/* Legal & Trust */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-white mb-4">
              {isDe ? 'Rechtliches' : 'Legal'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/imprint" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'Impressum' : 'Imprint'}</Link></li>
              <li><Link href="/privacy" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'Datenschutz' : 'Privacy Policy'}</Link></li>
              <li><Link href="/terms" className="hover:text-zinc-950 dark:hover:text-white transition-colors">{isDe ? 'AGB' : 'Terms of Service'}</Link></li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors text-start"
                >
                  {isDe ? 'Cookie-Einstellungen' : 'Cookie Settings'}
                </button>
              </li>
            </ul>
            <div className="mt-5 pt-4 border-t border-zinc-200/70 dark:border-white/10 space-y-1.5 text-xs">
              <p className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {isDe ? 'DSGVO-konformes EU-Hosting' : 'GDPR-compliant EU hosting'}
              </p>
              <p className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                {isDe ? '12 Sprachen · Weltweit nutzbar' : '12 languages · Worldwide ready'}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brandName} · {SITE_CONFIG.company.legalName} ({SITE_CONFIG.company.rcs})
          </p>
          <Link
            href="/register"
            onClick={() => trackEvent('sign_up_start', { locale, location: 'footer_cta' })}
            className="inline-flex items-center gap-1.5 font-semibold text-red-600 dark:text-red-400 hover:underline"
          >
            {isDe ? 'Eigenes Portal kostenlos einrichten' : 'Create Your Free Portal'}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
