import { SiteNav } from '@/components/SiteNav';
import { DynoConfiguratorStudio } from '@/components/dyno/DynoConfiguratorStudio';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isDe = locale === 'de';
  const base = buildPageMetadata({
    locale,
    path: '/dyno-configurator',
    title: isDe
      ? 'Kostenloser Chiptuning & Dyno Konfigurator per API | TunerPortal'
      : 'Free White-Label Chiptuning & Dyno Configurator API | TunerPortal',
    description: isDe
      ? 'Teste unseren Chiptuning- & Dyno-Konfigurator mit 165+ Herstellern, Live-Farbanpassung und eigenen Preisen – 100 % kostenlos per API für dein eigenes TunerPortal.'
      : 'Test our interactive chiptuning & dyno configurator with 165+ vehicle makes, live brand colors, and custom pricing — included 100% free via API for every TunerPortal.',
    keywords: [
      'Chiptuning Konfigurator API',
      'Dyno Configurator API',
      'White Label Tuning Configurator',
      'ECU Chiptuning Datenbank Widget',
    ],
  });

  return {
    ...base,
    other: {
      'tdm-reservation': '1',
      robots: 'noai, noimageai',
    },
  };
}

export default function DynoConfiguratorPage() {
  return (
    <div className="bg-white dark:bg-[#07070a] min-h-screen text-zinc-900 dark:text-zinc-100">
      <SiteNav />
      <main>
        <DynoConfiguratorStudio />
      </main>
    </div>
  );
}
