'use client';
import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, Link } from '@/i18n/routing';
import Image from 'next/image';
import { Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { CountrySelect } from '@/components/CountrySelect';
import {
  PhoneCountryInput,
  DIAL_COUNTRIES,
  DialCountry,
  findDialByCountryIso,
} from '@/components/PhoneCountryInput';
import { SiteNav } from '@/components/SiteNav';

export default function RegisterPage() {
  const t = useTranslations('RegisterPage');
  const locale = useLocale();
  const isDe = locale === 'de';
  const router = useRouter();

  const [dialCountry, setDialCountry] = useState<DialCountry>(
    DIAL_COUNTRIES[0] // +49 default; syncs automatically when user chooses country
  );
  const [localPhone, setLocalPhone] = useState('');

  const [form, setForm] = useState({
    email: '',
    password: '',
    companyName: '',
    firstName: '',
    lastName: '',
    address: '',
    zip: '',
    country: '',
    euVat: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCountryChange = (isoCode: string) => {
    setForm((prev) => ({ ...prev, country: isoCode }));
    const matchedDial = findDialByCountryIso(isoCode);
    if (matchedDial && !localPhone.trim()) {
      setDialCountry(matchedDial);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const digitsOnly = localPhone.replace(/[^\d]/g, '').replace(/^0+/, '');
    if (digitsOnly.length < 5) {
      setError(
        isDe
          ? 'Bitte gib eine gültige Handynummer inkl. Landesvorwahl ein.'
          : 'Please enter a valid mobile phone number with your country calling code.'
      );
      return;
    }

    const fullPhone = `${dialCountry.dial} ${digitsOnly}`;
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, phone: fullPhone }),
      });

      if (res.ok) {
        router.push({ pathname: '/login', query: { registered: 'true' } } as any);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t('registrationFailed'));
      }
    } catch {
      setError(t('registrationFailed'));
    } finally {
      setLoading(false);
    }
  };

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="min-h-screen bg-[#060608] flex flex-col relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 carbon-grid opacity-45 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-600/[0.07] rounded-full blur-[150px] pointer-events-none" />

      <SiteNav />

      <div className="flex-1 flex items-center justify-center p-4 py-12 relative z-10">
        <div className="max-w-2xl w-full bg-[#101015]/90 backdrop-blur-2xl border border-white/10 p-7 sm:p-10 rounded-3xl shadow-2xl">
          <div className="flex justify-center mb-5">
            <Image
              src="/logo.png"
              alt="TunerPortal Logo"
              width={200}
              height={46}
              style={{ width: 'auto', height: 'auto' }}
              className="object-contain drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
              priority
            />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-2 tracking-tight">
            {t('title')}
          </h1>
          <p className="text-xs text-zinc-400 text-center mb-7 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            {isDe ? 'Kostenlose Einrichtung (0 €) · Kein Code erforderlich' : 'Free Portal Setup (€0) · No Coding Required'}
          </p>

          {error && (
            <div className="p-3.5 mb-6 bg-red-500/10 text-red-400 text-sm text-center border border-red-500/25 rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7 relative z-10">
            <div className="space-y-4">
              <h2 className="text-zinc-400 font-mono uppercase tracking-wider text-xs font-semibold border-b border-white/10 pb-2">
                {t('step1Title')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="email"
                  placeholder={t('emailPlaceholder')}
                  required
                  value={form.email}
                  onChange={update('email')}
                  className="w-full bg-black/50 border border-white/10 px-4 py-3 rounded-xl text-white text-sm focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600"
                />
                <input
                  type="password"
                  placeholder={t('passwordPlaceholder')}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={update('password')}
                  className="w-full bg-black/50 border border-white/10 px-4 py-3 rounded-xl text-white text-sm focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-zinc-400 font-mono uppercase tracking-wider text-xs font-semibold border-b border-white/10 pb-2">
                {t('step2Title')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <input
                    type="text"
                    placeholder={t('companyNamePlaceholder')}
                    value={form.companyName}
                    onChange={update('companyName')}
                    className="w-full bg-black/50 border border-white/10 px-4 py-3 rounded-xl text-white text-sm focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600"
                  />
                </div>
                <input
                  type="text"
                  placeholder={t('firstNamePlaceholder')}
                  required
                  value={form.firstName}
                  onChange={update('firstName')}
                  className="w-full bg-black/50 border border-white/10 px-4 py-3 rounded-xl text-white text-sm focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600"
                />
                <input
                  type="text"
                  placeholder={t('lastNamePlaceholder')}
                  required
                  value={form.lastName}
                  onChange={update('lastName')}
                  className="w-full bg-black/50 border border-white/10 px-4 py-3 rounded-xl text-white text-sm focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600"
                />

                {/* Required Mobile Number with Country Calling Code Picker */}
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                    {isDe ? 'Handynummer (Vorwahl + Nummer) *' : 'Mobile Number (Country Code + Number) *'}
                  </label>
                  <PhoneCountryInput
                    dialCountry={dialCountry}
                    onDialCountryChange={setDialCountry}
                    localNumber={localPhone}
                    onLocalNumberChange={setLocalPhone}
                    placeholder={isDe ? 'z. B. 170 1234567 *' : 'e.g. 170 1234567 *'}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <input
                    type="text"
                    placeholder={t('addressPlaceholder')}
                    required
                    value={form.address}
                    onChange={update('address')}
                    className="w-full bg-black/50 border border-white/10 px-4 py-3 rounded-xl text-white text-sm focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600"
                  />
                </div>
                <input
                  type="text"
                  placeholder={t('zipPlaceholder')}
                  required
                  value={form.zip}
                  onChange={update('zip')}
                  className="w-full bg-black/50 border border-white/10 px-4 py-3 rounded-xl text-white text-sm focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600"
                />
                <CountrySelect
                  value={form.country}
                  onChange={handleCountryChange}
                  required
                />
                <div className="md:col-span-2">
                  <input
                    type="text"
                    placeholder={t('euVatPlaceholder')}
                    value={form.euVat}
                    onChange={update('euVat')}
                    className="w-full bg-black/50 border border-white/10 px-4 py-3 rounded-xl text-white text-sm focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-shimmer w-full bg-red-600 hover:bg-red-500 text-white font-semibold py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed tracking-wide text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-600/25"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> {t('creating')}
                </>
              ) : (
                <>
                  {t('submitBtn')}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-zinc-500 text-sm mt-7 text-center relative z-10">
            {t('alreadyActive')}{' '}
            <Link href="/login" className="text-white hover:underline transition-all font-medium">
              {t('signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
