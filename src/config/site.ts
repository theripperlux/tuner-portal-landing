export const SITE_URL = 'https://tunerportal.com';

/** TunerPortal's own customer portal: end customers register and sign in there. */
export const CUSTOMER_PORTAL_URL = 'https://customer.tunerportal.com';

export const ACTIVE_LOCALES = [
  'en',
  'de',
  'fr',
  'es',
  'it',
  'nl',
  'ar',
  'zh',
  'no',
  'pt',
  'ru',
  'sv',
] as const;

export type AppLocale = (typeof ACTIVE_LOCALES)[number];

export const RTL_LOCALES: readonly string[] = ['ar'];

export function isRtlLocale(locale: string): boolean {
  return RTL_LOCALES.includes(locale);
}

export const SITE_CONFIG = {
  brandName: 'TunerPortal',
  domain: 'tunerportal.com',
  url: SITE_URL,
  tagline: 'YOUR BRAND. YOUR CUSTOMERS. YOUR FILE SERVICE.',
  supportEmail: 'support@tunerportal.com',
  infoEmail: 'info@deepxclusive.com',
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '352661293088').replace(/[^\d]/g, ''),
  whatsappDisplay: '+352 661 293 088',
  referenceProject: {
    name: 'ECUFile.eu',
    displayDomain: 'www.ecufile.eu',
    url: 'https://www.ecufile.eu',
    customerPortalDomain: 'portal.ecufile.eu',
    customerPortalUrl: 'https://portal.ecufile.eu',
    caseStudyPath: '/case-studies/ecufile',
    ownerDisclosure: 'Official Partner — owned and operated by the TunerPortal team (DEEPXCLUSIVE SARLS)',
  },
  officialPartners: [
    {
      name: 'ECUFile.eu',
      displayDomain: 'www.ecufile.eu',
      url: 'https://www.ecufile.eu',
      roleDe: 'Offizieller Partner · Beispiel-Landingpage',
      roleEn: 'Official Partner · Example Landing Page',
      testPortalDomain: 'portal.ecufile.eu',
      testPortalUrl: 'https://portal.ecufile.eu',
    },
    {
      name: 'Deepxclusive',
      displayDomain: 'www.Deepxclusive.com',
      url: 'https://www.deepxclusive.com',
      roleDe: 'Offizieller Partner',
      roleEn: 'Official Partner',
    },
    {
      name: 'TunerFiles.eu',
      displayDomain: 'www.tunerfiles.eu',
      url: 'https://www.tunerfiles.eu',
      roleDe: 'Offizieller Partner',
      roleEn: 'Official Partner',
    },
  ],
  dns: {
    adminCname: '70d64f5d10ce3321.vercel-dns-017.com.',
    customerCname: '2145f1913d58fb07.vercel-dns-017.com.',
    rootARecord: '216.150.1.1',
  },
  company: {
    legalName: 'DEEPXCLUSIVE SARLS',
    representatives: 'Tom ROSSLER, Daniel CONRARDY, Antonio AMARAL',
    rcs: 'RCS Luxembourg No. B249026',
    address: "20, Rue d'Arlon, L-9155 Grosbous, Luxembourg",
    vatId: 'LU32633157',
    phone: '+352 838072201',
    email: 'info@deepxclusive.com',
    supportEmail: 'support@tunerportal.com',
    hostingRegion: 'European Union (GDPR-compliant servers)',
  },
} as const;

export const WHATSAPP_MESSAGES: Record<string, string> = {
  en: 'Hello, I am interested in creating my own white-label tuning file service portal. Can you help me get started?',
  de: 'Hallo, ich interessiere mich für ein eigenes White-Label-Fileservice-Portal. Könnt ihr mir bei der Einrichtung helfen?',
  fr: 'Bonjour, je souhaite créer mon propre portail de service de fichiers ECU en marque blanche. Pouvez-vous m’aider à démarrer ?',
  es: 'Hola, estoy interesado en crear mi propio portal de servicio de archivos ECU de marca blanca. ¿Podéis ayudarme a empezar?',
  it: 'Ciao, sono interessato a creare il mio portale white-label di servizi file ECU. Potete aiutarmi a iniziare?',
  nl: 'Hallo, ik ben geïnteresseerd in het opzetten van mijn eigen white-label ECU-fileserviceportaal. Kunnen jullie mij helpen starten?',
  pt: 'Olá, estou interessado em criar o meu próprio portal white-label de serviço de ficheiros ECU. Podem ajudar-me a começar?',
  no: 'Hei, jeg er interessert i å opprette min egen white-label ECU-filtjenesteportal. Kan dere hjelpe meg i gang?',
  sv: 'Hej, jag är intresserad av att skapa min egen white-label ECU-filtjänstportal. Kan ni hjälpa mig komma igång?',
  ru: 'Здравствуйте, меня интересует создание собственного white-label портала ECU-файлов. Можете помочь с запуском?',
  ar: 'مرحبًا، أنا مهتم بإنشاء بوابة خدمة ملفات ECU الخاصة بي بالعلامة البيضاء. هل يمكنكم مساعدتي في البدء؟',
  zh: '您好，我想创建自己的白标 ECU 文件服务门户，请问可以协助我开始吗？',
};

export function getWhatsAppUrl(locale: string, customMessage?: string): string {
  const msg = customMessage || WHATSAPP_MESSAGES[locale] || WHATSAPP_MESSAGES.en;
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}
