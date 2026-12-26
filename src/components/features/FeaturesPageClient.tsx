'use client';

import { useTranslations, useLocale } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { Link } from '@/i18n/routing';
import {
  UploadCloud,
  Cpu,
  Trash2,
  MessageSquare,
  ShoppingCart,
  Key,
  BarChart3,
  Database,
  Zap,
  Banknote,
  ShieldCheck,
  CreditCard,
  Briefcase,
  Receipt,
  Paintbrush,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { getWhatsAppUrl } from '@/config/site';
import { trackEvent } from '@/lib/analytics';

export default function FeaturesPage() {
  const t = useTranslations('Showcase');
  const locale = useLocale();
  const isDe = locale === 'de';
  const [activeTab, setActiveTab] = useState<'customer' | 'admin'>('customer');
  const whatsappUrl = getWhatsAppUrl(locale);

  const customerFeatures = [
    { icon: UploadCloud, title: t('customer.f1Title'), desc: t('customer.f1Desc') },
    { icon: Cpu, title: t('customer.f2Title'), desc: t('customer.f2Desc') },
    { icon: Trash2, title: t('customer.f3Title'), desc: t('customer.f3Desc') },
    { icon: MessageSquare, title: t('customer.f4Title'), desc: t('customer.f4Desc') },
    { icon: ShoppingCart, title: t('customer.f5Title'), desc: t('customer.f5Desc') },
    { icon: Key, title: t('customer.f6Title'), desc: t('customer.f6Desc') },
    { icon: BarChart3, title: t('customer.f7Title'), desc: t('customer.f7Desc') },
    { icon: Database, title: t('customer.f8Title'), desc: t('customer.f8Desc') },
  ];

  const adminFeatures = [
    { icon: Zap, title: t('admin.f1Title'), desc: t('admin.f1Desc') },
    { icon: Banknote, title: t('admin.f2Title'), desc: t('admin.f2Desc') },
    { icon: ShieldCheck, title: t('admin.f3Title'), desc: t('admin.f3Desc') },
    { icon: CreditCard, title: t('admin.f4Title'), desc: t('admin.f4Desc') },
    { icon: Briefcase, title: t('admin.f5Title'), desc: t('admin.f5Desc') },
    { icon: BarChart3, title: t('admin.f6Title'), desc: t('admin.f6Desc') },
    { icon: Receipt, title: t('admin.f7Title'), desc: t('admin.f7Desc') },
    { icon: Paintbrush, title: t('admin.f8Title'), desc: t('admin.f8Desc') },
  ];

  const currentFeatures = activeTab === 'customer' ? customerFeatures : adminFeatures;

  const screenshots = [
    { src: '/screenshots/admin-file-services.png', label: isDe ? 'Fileservice-Workflow' : 'File Services Workflow' },
    { src: '/screenshots/admin-customers.png', label: isDe ? 'Kunden- & Händlerverwaltung' : 'Customer & Dealer CRM' },
    { src: '/screenshots/admin-invoice.png', label: isDe ? 'Rechnungen & Zahlungen' : 'Invoicing & Billing' },
    { src: '/screenshots/admin-branding.png', label: isDe ? 'Plattform- & Branding-Einstellungen' : 'Platform & Branding Settings' },
    { src: '/screenshots/customer-dashboard.png', label: isDe ? 'Kundenportal-Dashboard' : 'Customer Portal Dashboard' },
    { src: '/screenshots/customer-new-file.png', label: isDe ? 'ECU-Upload-Assistent' : 'ECU File Upload Wizard' },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 font-sans">
      <SiteNav />

      {/* Hero */}
      <section className="pt-16 pb-16 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-mono font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 mb-6">
            {isDe ? 'Vollständige Funktionsübersicht' : 'Complete Platform Capabilities'}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-zinc-950 dark:text-white mb-5 tracking-tight">
            {isDe
              ? 'Alle Funktionen für dein White-Label Tuning-Portal'
              : 'Every Feature Built for Modern ECU File Services'}
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-10">
            {t('subtitle')}
          </p>

          {/* Toggle Switch */}
          <div className="inline-flex bg-zinc-100 dark:bg-white/5 p-1 rounded-xl border border-zinc-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('customer')}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'customer'
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {t('toggleCustomer')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {t('toggleAdmin')}
            </button>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 border-b border-zinc-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {currentFeatures.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={`${activeTab}-${i}`}
                  className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 p-6 rounded-2xl hover:border-red-500/40 transition-all shadow-sm flex flex-col"
                >
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/5 flex items-center justify-center mb-5 text-zinc-800 dark:text-zinc-200">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white mb-2">
                    {f.title}
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed flex-grow">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real Screenshots */}
      <section className="py-20 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-red-600 dark:text-red-400 font-semibold mb-2">
              {isDe ? 'Echte Produktansichten' : 'Real Interface Screenshots'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white mb-3">
              {isDe ? 'Einblick in Admin-Dashboard & Kundenportal' : 'Inside the Admin Panel & Customer Portal'}
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              {isDe
                ? 'Keine generischen Mockups – alle Screenshots zeigen die echte TunerPortal-Oberfläche.'
                : 'No mockups — every screen below shows the real TunerPortal production software.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {screenshots.map((shot) => (
              <div
                key={shot.src}
                className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111114] shadow-sm"
              >
                <div className="relative aspect-[16/10] bg-zinc-900 border-b border-zinc-200 dark:border-white/10">
                  <Image
                    src={shot.src}
                    alt={shot.label}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="px-4 py-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {shot.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 text-center px-4">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white mb-4">
          {isDe ? 'Starte dein eigenes Portal kostenlos' : 'Ready to Launch Your Own Branded Portal?'}
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400 mb-8 max-w-xl mx-auto">
          {isDe
            ? '0 € Einrichtungsgebühr, eigene Domain und volle Kontrolle über Preise, Kunden und Files.'
            : '€0 setup fee, your own custom domain, and complete control over pricing, customers, and files.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            onClick={() => trackEvent('sign_up_start', { locale, location: 'features_bottom_cta' })}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-sm transition-colors"
          >
            {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-6 py-3.5 border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 text-zinc-900 dark:text-white rounded-xl font-semibold text-sm hover:bg-zinc-50 dark:hover:bg-white/10 transition-colors"
          >
            {isDe ? 'Preise & Credits ansehen' : 'View Pricing'}
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 text-zinc-900 dark:text-white rounded-xl font-semibold text-sm hover:border-[#25D366] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
