import React from 'react';
import { getLocale } from 'next-intl/server';
import SetupGuide from '@/components/setup-guide/SetupGuide';
import { DomainSetupGuide } from '@/components/setup-guide/DomainSetupGuide';
import { SiteNav } from '@/components/SiteNav';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/setup-guide',
    title: isDe
      ? 'Einrichtungsanleitung | Eigenes Tuning-Portal verbinden | TunerPortal'
      : 'Setup Guide | Connect Your Domain & Launch Your Portal | TunerPortal',
    description: isDe
      ? 'Schritt-für-Schritt-Anleitung für dein eigenes TunerPortal: Subdomains konfigurieren, DNS-Einträge verbinden, Zahlungsanbieter und Preise einrichten.'
      : 'Step-by-step interactive setup guide for TunerPortal: connect your customer and admin domains, configure branding, payments, and launch your ECU file service.',
  });
}

export default async function SetupGuidePage() {
  const locale = await getLocale();
  const isDe = locale === 'de';

  return (
    <div className="bg-white dark:bg-[#050505] min-h-screen text-black dark:text-white transition-colors">
      <SiteNav />
      <main className="pt-24 pb-20">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 mb-8">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {isDe
              ? 'TunerPortal Einrichtungsanleitung'
              : 'TunerPortal Setup Guide'}
          </h1>
        </div>
        <DomainSetupGuide isDe={isDe} />
        <SetupGuide />
      </main>
    </div>
  );
}
