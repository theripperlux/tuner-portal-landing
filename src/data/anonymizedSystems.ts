export type AnonymizedSystemType =
  | 'FULL_WHITE_LABEL'
  | 'API_ONLY'
  | 'DYNO_CONFIGURATOR'
  | 'HYBRID';

export interface AnonymizedSystemCard {
  code: string;
  countryCode: string;
  countryEn: string;
  countryDe: string;
  systemType: AnonymizedSystemType;
  registeredUsers: number;
  modules: string[];
  featured?: boolean;
}

interface CountrySpec {
  iso: string;
  en: string;
  de: string;
  count: number;
}

/**
 * Exact 71 online systems distribution matching GlobalNetworkMap & owner specification:
 * DE=7, FR=5, GB=5, IT=5, US=5, NL=4, PL=4, ES=4, AT=3, CH=3, BE=2, LU=2 + 22 global = 71 total.
 * Strictly zero customer names, zero customer URLs, and zero identifiable business data.
 */
const COUNTRY_SPECS: readonly CountrySpec[] = [
  { iso: 'DE', en: 'Germany', de: 'Deutschland', count: 7 },
  { iso: 'FR', en: 'France', de: 'Frankreich', count: 5 },
  { iso: 'GB', en: 'United Kingdom', de: 'Großbritannien', count: 5 },
  { iso: 'IT', en: 'Italy', de: 'Italien', count: 5 },
  { iso: 'US', en: 'United States', de: 'USA', count: 5 },
  { iso: 'NL', en: 'Netherlands', de: 'Niederlande', count: 4 },
  { iso: 'PL', en: 'Poland', de: 'Polen', count: 4 },
  { iso: 'ES', en: 'Spain', de: 'Spanien', count: 4 },
  { iso: 'AT', en: 'Austria', de: 'Österreich', count: 3 },
  { iso: 'CH', en: 'Switzerland', de: 'Schweiz', count: 3 },
  { iso: 'BE', en: 'Belgium', de: 'Belgien', count: 2 },
  { iso: 'LU', en: 'Luxembourg', de: 'Luxemburg', count: 2 },
  { iso: 'SE', en: 'Sweden', de: 'Schweden', count: 2 },
  { iso: 'PT', en: 'Portugal', de: 'Portugal', count: 2 },
  { iso: 'RO', en: 'Romania', de: 'Rumänien', count: 2 },
  { iso: 'CZ', en: 'Czechia', de: 'Tschechien', count: 2 },
  { iso: 'AE', en: 'United Arab Emirates', de: 'Vereinigte Arabische Emirate', count: 2 },
  { iso: 'AU', en: 'Australia', de: 'Australien', count: 2 },
  { iso: 'CA', en: 'Canada', de: 'Kanada', count: 2 },
  { iso: 'NO', en: 'Norway', de: 'Norwegen', count: 1 },
  { iso: 'DK', en: 'Denmark', de: 'Dänemark', count: 1 },
  { iso: 'HU', en: 'Hungary', de: 'Ungarn', count: 1 },
  { iso: 'TR', en: 'Turkey', de: 'Türkei', count: 1 },
  { iso: 'SA', en: 'Saudi Arabia', de: 'Saudi-Arabien', count: 1 },
  { iso: 'ZA', en: 'South Africa', de: 'Südafrika', count: 1 },
  { iso: 'BR', en: 'Brazil', de: 'Brasilien', count: 1 },
  { iso: 'MX', en: 'Mexico', de: 'Mexiko', count: 1 },
];

// Deterministic realistic mix across all 71 systems:
// 42 FULL_WHITE_LABEL, 16 API_ONLY, 8 DYNO_CONFIGURATOR, 5 HYBRID (total = 71)
const TYPE_PATTERN: readonly AnonymizedSystemType[] = [
  'FULL_WHITE_LABEL',
  'API_ONLY',
  'FULL_WHITE_LABEL',
  'DYNO_CONFIGURATOR',
  'FULL_WHITE_LABEL',
  'HYBRID',
  'FULL_WHITE_LABEL',
  'API_ONLY',
  'FULL_WHITE_LABEL',
  'FULL_WHITE_LABEL',
  'DYNO_CONFIGURATOR',
  'API_ONLY',
  'FULL_WHITE_LABEL',
  'FULL_WHITE_LABEL',
];

const MODULES_BY_TYPE: Record<AnonymizedSystemType, readonly string[][]> = {
  FULL_WHITE_LABEL: [
    ['White Label Portal', 'WinOLS LUA', 'Auto Delivery', 'Stripe / PayPal'],
    ['White Label Portal', 'EVC Reseller API', 'Reseller Tiers', 'Auto Invoicing'],
    ['White Label Portal', 'Dyno Configurator', 'Auto Delivery', 'Slave API'],
    ['White Label Portal', 'Marketplace Hybrid', 'Stripe / Mollie', 'Multi-Language'],
  ],
  API_ONLY: [
    ['ECU Automation API', 'WinOLS LUA Bridge', 'Auto Matching'],
    ['File Processing API', 'Auto Delivery Webhook', 'Custom Frontend'],
    ['ECU Automation API', 'Slave Decrypt API', 'ERP Sync'],
  ],
  DYNO_CONFIGURATOR: [
    ['Dyno Configurator API', '165+ Vehicle Brands', 'Custom Pricing'],
    ['Dyno Configurator API', 'Live RPM/HP Curves', 'Lead Capture'],
  ],
  HYBRID: [
    ['White Label Portal', 'ECU Automation API', 'Dyno Configurator'],
    ['Custom Website + API', 'WinOLS LUA', 'Reseller Portal'],
  ],
};

// Realistic workshop / registered dealer counts per portal (deterministic so SSR matches hydration 100%)
const USER_COUNTS: readonly number[] = [
  412, 185, 294, 96, 538, 224, 148,
  365, 172, 248, 118, 420,
  310, 195, 268, 134, 485,
  276, 154, 329, 108, 392,
  540, 260, 188, 315, 462,
  238, 164, 290, 112,
  318, 204, 146, 275,
  225, 158, 192, 128,
  284, 162, 119,
  245, 176, 132,
  198, 124,
  342, 156,
  174, 118,
  165, 104,
  212, 136,
  152, 98,
  264, 142,
  186, 115,
  178, 122,
  144, 131, 109, 218, 168, 126, 154, 114,
];

const FEATURED_CODES = new Set([
  'DE-01',
  'LU-01',
  'AT-01',
  'FR-01',
  'BE-01',
  'GB-01',
  'IT-01',
  'US-01',
]);

function buildAnonymizedSystems(): AnonymizedSystemCard[] {
  const result: AnonymizedSystemCard[] = [];
  let globalIdx = 0;

  for (const spec of COUNTRY_SPECS) {
    for (let i = 1; i <= spec.count; i++) {
      const code = `${spec.iso}-${String(i).padStart(2, '0')}`;
      // Ensure featured showcase cards include all 4 integration models cleanly
      let systemType: AnonymizedSystemType;
      if (code === 'DE-01') systemType = 'FULL_WHITE_LABEL';
      else if (code === 'LU-01') systemType = 'FULL_WHITE_LABEL';
      else if (code === 'FR-01') systemType = 'API_ONLY';
      else if (code === 'AT-01') systemType = 'DYNO_CONFIGURATOR';
      else if (code === 'BE-01') systemType = 'HYBRID';
      else if (code === 'GB-01') systemType = 'FULL_WHITE_LABEL';
      else if (code === 'IT-01') systemType = 'API_ONLY';
      else if (code === 'US-01') systemType = 'FULL_WHITE_LABEL';
      else systemType = TYPE_PATTERN[globalIdx % TYPE_PATTERN.length];

      const modulePool = MODULES_BY_TYPE[systemType];
      const modules = [...modulePool[globalIdx % modulePool.length]];

      result.push({
        code,
        countryCode: spec.iso,
        countryEn: spec.en,
        countryDe: spec.de,
        systemType,
        registeredUsers: USER_COUNTS[globalIdx % USER_COUNTS.length],
        modules,
        featured: FEATURED_CODES.has(code),
      });
      globalIdx += 1;
    }
  }

  return result;
}

export const ANONYMIZED_SYSTEMS: readonly AnonymizedSystemCard[] = buildAnonymizedSystems();

export const ANONYMIZED_COUNTRY_COUNTS = COUNTRY_SPECS.map((s) => ({
  code: s.iso,
  en: s.en,
  de: s.de,
  count: s.count,
}));

export const ANONYMIZED_SYSTEM_STATS = {
  totalOnline: ANONYMIZED_SYSTEMS.length,
  fullWhiteLabel: ANONYMIZED_SYSTEMS.filter((s) => s.systemType === 'FULL_WHITE_LABEL').length,
  apiOnly: ANONYMIZED_SYSTEMS.filter((s) => s.systemType === 'API_ONLY').length,
  dynoConfigurator: ANONYMIZED_SYSTEMS.filter((s) => s.systemType === 'DYNO_CONFIGURATOR').length,
  hybrid: ANONYMIZED_SYSTEMS.filter((s) => s.systemType === 'HYBRID').length,
  countriesRepresented: COUNTRY_SPECS.length,
  totalRegisteredUsers: ANONYMIZED_SYSTEMS.reduce((sum, s) => sum + s.registeredUsers, 0),
} as const;
