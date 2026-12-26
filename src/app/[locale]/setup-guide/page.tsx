import React from 'react';
import { getLocale } from 'next-intl/server';
import SetupGuide from '@/components/setup-guide/SetupGuide';
import { DomainSetupGuide } from '@/components/setup-guide/DomainSetupGuide';
import { SiteNav } from '@/components/SiteNav';

export const metadata = {
  title: 'Setup Guide | TunerPortal',
  description: 'Interactive Setup Guide for TunerPortal: connect your domains and configure your Admin Panel',
};

export default async function SetupGuidePage() {
  const locale = await getLocale();

  return (
    <div className="bg-white dark:bg-[#050505] min-h-screen text-black dark:text-white transition-colors">
      <SiteNav />
      <div className="pt-24 pb-20">
        <DomainSetupGuide isDe={locale === 'de'} />
        <SetupGuide />
      </div>
    </div>
  );
}
