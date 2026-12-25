'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Car, Truck, Tractor, Bike, HardHat, Check } from 'lucide-react';
import { PRICING_CONFIG, VehicleCategory, calculateMarketplaceCredits } from '@/config/pricing';
import { trackEvent } from '@/lib/analytics';

export function PricingCalculator() {
  const t = useTranslations('PricingPage');
  const locale = useLocale();

  const [vehicle, setVehicle] = useState<VehicleCategory>('car');
  const [tuningSelected, setTuningSelected] = useState(true);
  const [deactSelected, setDeactSelected] = useState(false);
  const [miscleSelected, setMiscleSelected] = useState(false);

  const currentPrices = PRICING_CONFIG.marketplaceRates[vehicle];
  const calc = calculateMarketplaceCredits(vehicle, {
    tuning: tuningSelected,
    deact: deactSelected,
    miscle: miscleSelected,
  });

  const vehicles: { id: VehicleCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'car', label: t('car'), icon: Car },
    { id: 'truck', label: t('truck'), icon: Truck },
    { id: 'agri', label: t('agri'), icon: Tractor },
    { id: 'const', label: t('const'), icon: HardHat },
    { id: 'moto', label: t('moto'), icon: Bike },
  ];

  const handleVehicle = (v: VehicleCategory) => {
    setVehicle(v);
    trackEvent('pricing_calculator_used', { locale, vehicle_type: v });
  };

  return (
    <div className="bg-white dark:bg-[#111114] p-6 md:p-10 rounded-3xl border border-zinc-200 dark:border-white/10 shadow-xl shadow-black/5 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white mb-2">
          {t('calcTitle')}
        </h3>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">{t('calcDesc')}</p>
      </div>

      <div className="flex flex-wrap gap-2.5 justify-center mb-8">
        {vehicles.map((v) => {
          const Icon = v.icon;
          const active = vehicle === v.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => handleVehicle(v.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                active
                  ? 'bg-red-600 text-white border-red-600 shadow-sm'
                  : 'bg-zinc-50 dark:bg-white/5 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:border-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {v.label}
            </button>
          );
        })}
      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-8">
        <button
          type="button"
          onClick={() => setTuningSelected(!tuningSelected)}
          className={`text-start p-6 rounded-2xl border-2 transition-all relative ${
            tuningSelected
              ? 'border-red-600 bg-red-50/60 dark:bg-red-500/10'
              : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20'
          }`}
        >
          {tuningSelected && (
            <span className="absolute top-4 end-4 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center">
              <Check className="w-3.5 h-3.5" />
            </span>
          )}
          <h4 className="font-semibold text-sm uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
            {t('colTuning')}
          </h4>
          <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
            {calc.tuningCredits > 0 ? calc.tuningCredits : currentPrices.tuning}{' '}
            <span className="text-sm text-zinc-500 font-normal">CRD</span>
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            ({(calc.tuningCredits > 0 ? calc.tuningCredits : currentPrices.tuning) * PRICING_CONFIG.creditValueEur} € {PRICING_CONFIG.vatNote})
          </p>
        </button>

        <button
          type="button"
          onClick={() => setDeactSelected(!deactSelected)}
          className={`text-start p-6 rounded-2xl border-2 transition-all relative ${
            deactSelected
              ? 'border-red-600 bg-red-50/60 dark:bg-red-500/10'
              : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20'
          }`}
        >
          {deactSelected && (
            <span className="absolute top-4 end-4 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center">
              <Check className="w-3.5 h-3.5" />
            </span>
          )}
          <h4 className="font-semibold text-sm uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
            {t('colDeact')}
          </h4>
          <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
            {deactSelected ? calc.deactCredits : currentPrices.deact}{' '}
            <span className="text-sm text-zinc-500 font-normal">CRD</span>
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            ({(deactSelected ? calc.deactCredits : currentPrices.deact) * PRICING_CONFIG.creditValueEur} €){' '}
            {deactSelected && calc.deactCredits === 0 && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold ms-1">
                {locale === 'de' ? 'INKLUSIVE' : 'INCLUDED'}
              </span>
            )}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMiscleSelected(!miscleSelected)}
          className={`text-start p-6 rounded-2xl border-2 transition-all relative ${
            miscleSelected
              ? 'border-red-600 bg-red-50/60 dark:bg-red-500/10'
              : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20'
          }`}
        >
          {miscleSelected && (
            <span className="absolute top-4 end-4 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center">
              <Check className="w-3.5 h-3.5" />
            </span>
          )}
          <h4 className="font-semibold text-sm uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
            {t('colMiscle')}
          </h4>
          <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
            {miscleSelected ? calc.miscleCredits : currentPrices.miscle}{' '}
            <span className="text-sm text-zinc-500 font-normal">CRD</span>
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            ({(miscleSelected ? calc.miscleCredits : currentPrices.miscle) * PRICING_CONFIG.creditValueEur} € {PRICING_CONFIG.vatNote})
          </p>
        </button>
      </div>

      <div className="bg-zinc-50 dark:bg-white/[0.03] rounded-2xl p-6 sm:p-8 text-center border border-zinc-200 dark:border-white/10">
        <p className="text-zinc-500 font-semibold uppercase tracking-widest text-xs mb-2">
          {t('calcTotal')}
        </p>
        <div className="flex items-baseline justify-center gap-4 flex-wrap">
          <div className="font-display text-5xl font-bold text-red-600 dark:text-red-400">
            {calc.totalCredits}{' '}
            <span className="text-xl text-zinc-500 font-medium">CRD</span>
          </div>
          <div className="font-mono text-2xl font-semibold text-zinc-700 dark:text-zinc-300">
            = {calc.totalEur} €{' '}
            <span className="text-xs font-normal text-zinc-500">({PRICING_CONFIG.vatNote})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
