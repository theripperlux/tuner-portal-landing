import { buildPageMetadata } from '@/lib/seo';
import PricingPageClient from '@/components/pricing/PricingPageClient';

const PRICING_SEO: Record<string, { title: string; description: string }> = {
  en: {
    title: 'Pricing & Credit System | White Label ECU File Service | TunerPortal',
    description:
      'Transparent pay-per-use credit pricing for your white-label ECU file service portal. €0 setup fee, €5 per own file (1 credit), Auto Managed, and Marketplace options.',
  },
  de: {
    title: 'Preise & Credit-System | White-Label ECU Fileservice | TunerPortal',
    description:
      'Transparentes Credit-System für dein eigenes White-Label ECU-Fileservice-Portal. 0 € Einrichtung, 5 € je eigenem File (1 Credit), Auto Managed & Marketplace.',
  },
  fr: {
    title: 'Tarifs & Système de Crédits | Portail ECU Marque Blanche | TunerPortal',
    description:
      'Tarification transparente à l’usage pour votre portail de fichiers ECU en marque blanche. 0 € de mise en place, 5 € par fichier propre (1 crédit), Auto Managed et Marketplace.',
  },
  es: {
    title: 'Precios y Sistema de Créditos | Portal ECU Marca Blanca | TunerPortal',
    description:
      'Precios transparentes por uso para tu portal de archivos ECU marca blanca. 0 € de configuración, 5 € por archivo propio (1 crédito), Auto Managed y Marketplace.',
  },
  it: {
    title: 'Prezzi e Sistema Crediti | Portale ECU White Label | TunerPortal',
    description:
      'Listino trasparente a crediti per il tuo portale file ECU white-label. 0 € attivazione, 5 € per file proprio (1 credito), Auto Managed e Marketplace.',
  },
  nl: {
    title: 'Prijzen & Creditsysteem | White Label ECU Portaal | TunerPortal',
    description:
      'Transparant creditsysteem voor jouw white-label ECU-fileserviceportaal. €0 opstartkosten, €5 per eigen bestand (1 credit), Auto Managed en Marketplace.',
  },
  ar: {
    title: 'الأسعار ونظام الأرصدة | بوابة ملفات ECU بالعلامة البيضاء | TunerPortal',
    description:
      'تسعير شفاف بنظام الأرصدة لبوابة خدمة ملفات ECU الخاصة بك. 0 يورو رسوم إعداد و5 يورو لكل ملف خاص مع خيارات Auto Managed وMarketplace.',
  },
  zh: {
    title: '价格与积分体系 | White Label ECU 文件服务门户 | TunerPortal',
    description:
      '透明的按量计费积分体系：0 欧元搭建费，自有文件仅需 1 积分（5 欧元），支持 Auto Managed 全托管与 Marketplace 按需采购。',
  },
  no: {
    title: 'Priser og Kredittsystem | White Label ECU-portal | TunerPortal',
    description:
      'Transparent kredittmodell for din white-label ECU-filtjenesteportal. €0 oppsett, €5 per egen fil (1 kreditt), Auto Managed og Marketplace.',
  },
  pt: {
    title: 'Preços e Sistema de Créditos | Portal ECU White Label | TunerPortal',
    description:
      'Sistema transparente de créditos para o seu portal de ficheiros ECU white-label. 0 € configuração, 5 € por ficheiro próprio (1 crédito), Auto Managed e Marketplace.',
  },
  ru: {
    title: 'Цены и Система Кредитов | White Label ECU Портал | TunerPortal',
    description:
      'Прозрачная кредитная модель для вашего white-label ECU файл-сервиса: 0 € за запуск, 5 € за собственный файл (1 кредит), Auto Managed и Marketplace.',
  },
  sv: {
    title: 'Priser och Kreditsystem | White Label ECU-portal | TunerPortal',
    description:
      'Transparent kreditsystem för din white-label ECU-filtjänstportal. €0 startavgift, €5 per egen fil (1 kredit), Auto Managed och Marketplace.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const copy = PRICING_SEO[locale] || PRICING_SEO.en;

  return buildPageMetadata({
    locale,
    path: '/pricing',
    title: copy.title,
    description: copy.description,
    keywords: [
      'Tuning Portal Pricing',
      'ECU File Service Credit System',
      'White Label Tuning Portal Cost',
      'Chiptuning Fileservice Preise',
      'Auto Managed File Service',
    ],
  });
}

export default function PricingPage() {
  return <PricingPageClient />;
}
