export const PRICING_CONFIG = {
  currency: 'EUR',
  currencySymbol: '€',
  vatNote: 'excl. VAT',
  setupFeeEur: 0,
  creditValueEur: 5,
  minActivationCredits: 10,
  minActivationEur: 50,
  ownFileCredits: 1,
  ownFileEur: 5,
  addons: {
    cvnPatchCredits: 1,
    cvnPatchEur: 5,
    autoDtcCredits: 0.1,
    autoDtcEur: 0.5,
  },
  /**
   * Authoritative Credit Costs per Solution (aligned with good-pricing.png):
   * - CAR: 6 / 3 / 4
   * - TRUCK / BUS: 12 / 6 / 12
   * - AGRICULTURE: 12 / 6 / 12
   * - CONSTRUCTION: 12 / 6 / 12
   * - MOTORCYCLE: 9 / 3 / 6
   */
  marketplaceRates: {
    car: { tuning: 6, deact: 3, miscle: 4 },
    truck: { tuning: 12, deact: 6, miscle: 12 },
    agri: { tuning: 12, deact: 6, miscle: 12 },
    const: { tuning: 12, deact: 6, miscle: 12 },
    moto: { tuning: 9, deact: 3, miscle: 6 },
  },
  supportedPaymentProviders: ['Stripe', 'PayPal', 'Mollie'] as const,
} as const;

export type VehicleCategory = keyof typeof PRICING_CONFIG.marketplaceRates;

export function creditsToEur(credits: number): number {
  return Math.round(credits * PRICING_CONFIG.creditValueEur * 100) / 100;
}

export function calculateMarketplaceCredits(
  vehicle: VehicleCategory,
  options: { tuning: boolean; deact: boolean; miscle: boolean }
): {
  tuningCredits: number;
  deactCredits: number;
  miscleCredits: number;
  totalCredits: number;
  totalEur: number;
} {
  const rates = PRICING_CONFIG.marketplaceRates[vehicle];
  const tuningCredits = options.tuning ? rates.tuning : 0;
  const miscleCredits = options.miscle
    ? options.tuning
      ? rates.miscle / 2
      : rates.miscle
    : 0;
  const deactCredits = options.deact
    ? options.tuning || options.miscle
      ? 0
      : rates.deact
    : 0;

  const totalCredits = tuningCredits + deactCredits + miscleCredits;
  return {
    tuningCredits,
    deactCredits,
    miscleCredits,
    totalCredits,
    totalEur: creditsToEur(totalCredits),
  };
}
