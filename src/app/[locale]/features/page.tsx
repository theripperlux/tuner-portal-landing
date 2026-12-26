import { buildPageMetadata } from '@/lib/seo';
import FeaturesPageClient from '@/components/features/FeaturesPageClient';

const FEATURES_SEO: Record<string, { title: string; description: string }> = {
  en: {
    title: 'All Platform Features | White Label ECU File Service Software | TunerPortal',
    description:
      'Explore every feature inside TunerPortal: branded customer portal, admin dashboard, WinOLS LUA automation, EVC reseller integration, payments, invoicing, and reseller management.',
  },
  de: {
    title: 'Alle Funktionen | White-Label ECU Fileservice Software | TunerPortal',
    description:
      'Entdecke alle Funktionen von TunerPortal: eigenes Kundenportal, Admin-Dashboard, WinOLS LUA Automatisierung, EVC-Reseller-Anbindung, Stripe/PayPal/Mollie & Händlerverwaltung.',
  },
  fr: {
    title: 'Toutes les Fonctionnalités | Logiciel Portail ECU Marque Blanche | TunerPortal',
    description:
      'Découvrez toutes les fonctionnalités de TunerPortal : portail client marque blanche, tableau de bord admin, automatisation WinOLS LUA, EVC, paiements et revendeurs.',
  },
  es: {
    title: 'Todas las Funciones | Software Portal ECU Marca Blanca | TunerPortal',
    description:
      'Explora todas las funciones de TunerPortal: portal de clientes marca blanca, panel admin, automatización WinOLS LUA, integración EVC, pagos y gestión de distribuidores.',
  },
  it: {
    title: 'Tutte le Funzionalità | Software Portale ECU White Label | TunerPortal',
    description:
      'Scopri tutte le funzioni di TunerPortal: portale clienti white-label, pannello admin, automazione WinOLS LUA, integrazione EVC, pagamenti e gestione rivenditori.',
  },
  nl: {
    title: 'Alle Functies | White Label ECU Fileservice Software | TunerPortal',
    description:
      'Ontdek alle functies van TunerPortal: eigen klantportaal, admin-dashboard, WinOLS LUA automatisering, EVC-integratie, betalingen en resellerbeheer.',
  },
  ar: {
    title: 'جميع الميزات | برنامج بوابة ملفات ECU بالعلامة البيضاء | TunerPortal',
    description:
      'استكشف ميزات TunerPortal الكاملة: بوابة عملاء بهويتك، لوحة إدارة، أتمتة WinOLS LUA، تكامل EVC، المدفوعات وإدارة الموزعين.',
  },
  zh: {
    title: '全部平台功能 | White Label ECU 文件服务软件 | TunerPortal',
    description:
      '全面了解 TunerPortal 功能：自定义品牌客户门户、管理后台、WinOLS LUA 自动化、EVC 经销商集成、在线支付与自动开票。',
  },
  no: {
    title: 'Alle Funksjoner | White Label ECU-filtjeneste Programvare | TunerPortal',
    description:
      'Utforsk alle funksjonene i TunerPortal: merkevaretilpasset kundeportal, adminpanel, WinOLS LUA-automatisering, EVC-integrasjon, betaling og forhandlere.',
  },
  pt: {
    title: 'Todas as Funcionalidades | Software Portal ECU White Label | TunerPortal',
    description:
      'Explore todas as funcionalidades do TunerPortal: portal de clientes white-label, painel admin, automação WinOLS LUA, integração EVC, pagamentos e revendedores.',
  },
  ru: {
    title: 'Все Функции Платформы | White Label ПО для ECU Файл-сервиса | TunerPortal',
    description:
      'Изучите возможности TunerPortal: брендированный клиентский портал, админ-панель, автоматизация WinOLS LUA, интеграция EVC, платежи и дилерская сеть.',
  },
  sv: {
    title: 'Alla Funktioner | White Label ECU-filtjänst Programvara | TunerPortal',
    description:
      'Utforska alla funktioner i TunerPortal: varumärkesanpassad kundportal, adminpanel, WinOLS LUA-automatisering, EVC-integration, betalningar och återförsäljare.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const copy = FEATURES_SEO[locale] || FEATURES_SEO.en;

  return buildPageMetadata({
    locale,
    path: '/features',
    title: copy.title,
    description: copy.description,
    keywords: [
      'Tuning Portal Software Features',
      'ECU File Service Software',
      'White Label Tuning Portal',
      'WinOLS LUA Automation',
      'EVC Reseller Portal',
    ],
  });
}

export default function FeaturesPage() {
  return <FeaturesPageClient />;
}
