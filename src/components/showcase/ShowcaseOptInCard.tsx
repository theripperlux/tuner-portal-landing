'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2, Send, ShieldCheck } from 'lucide-react';

/**
 * PHASE 23 — Voluntary Customer Showcase Opt-In.
 * - Unchecked by default; strictly voluntary.
 * - Requires manual administrative verification before public display.
 * - Does not send automated customer emails.
 */
export function ShowcaseOptInCard() {
  const t = useTranslations('Showcase');

  const [companyName, setCompanyName] = useState('');
  const [publicCustomerUrl, setPublicCustomerUrl] = useState('https://');
  const [countryCode, setCountryCode] = useState('');
  const [preferredIntegrationNote, setPreferredIntegrationNote] = useState('');
  const [publicDescription, setPublicDescription] = useState('');
  const [optInConfirmed, setOptInConfirmed] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!optInConfirmed) {
      setStatus({ type: 'err', text: t('optInCheckboxRequired') });
      return;
    }

    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('/api/showcase/opt-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          publicCustomerUrl,
          countryCode: countryCode.trim() ? countryCode.trim().toUpperCase() : null,
          preferredIntegrationNote,
          publicDescription,
          optInConfirmed: true,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ type: 'err', text: data.error || t('optInError') });
      } else {
        setStatus({ type: 'ok', text: t('optInSuccess') });
        setCompanyName('');
        setPublicCustomerUrl('https://');
        setCountryCode('');
        setPreferredIntegrationNote('');
        setPublicDescription('');
        setOptInConfirmed(false);
      }
    } catch {
      setStatus({ type: 'err', text: t('optInError') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="get-featured"
      className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111116] p-6 sm:p-8 shadow-sm"
    >
      <div className="max-w-2xl mb-6">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400 mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          {t('optInEyebrow')}
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
          {t('optInTitle')}
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
          {t('optInDesc')}
        </p>
      </div>

      {status?.type === 'ok' ? (
        <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3 text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">{status.text}</p>
            <p className="text-xs opacity-80 mt-1">{t('optInWithdrawalNote')}</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                {t('optInCompanyLabel')} *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Your Tuning Company"
                className="w-full rounded-xl bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                {t('optInUrlLabel')} *
              </label>
              <input
                type="url"
                required
                value={publicCustomerUrl}
                onChange={(e) => setPublicCustomerUrl(e.target.value)}
                placeholder="https://portal.yourbrand.com"
                className="w-full rounded-xl bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/15 px-3.5 py-2.5 text-sm font-mono text-zinc-950 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                {t('optInCountryLabel')}
              </label>
              <input
                type="text"
                maxLength={2}
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                placeholder="DE, AT, LU, FR..."
                className="w-full rounded-xl bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/15 px-3.5 py-2.5 text-sm font-mono uppercase text-zinc-950 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                {t('optInDescriptionLabel')} *
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={400}
                value={publicDescription}
                onChange={(e) => setPublicDescription(e.target.value)}
                placeholder={t('optInDescriptionPlaceholder')}
                className="w-full rounded-xl bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                {t('optInIntegrationNoteLabel')}
              </label>
              <textarea
                rows={3}
                maxLength={300}
                value={preferredIntegrationNote}
                onChange={(e) => setPreferredIntegrationNote(e.target.value)}
                placeholder={t('optInIntegrationNotePlaceholder')}
                className="w-full rounded-xl bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 cursor-pointer">
            <input
              type="checkbox"
              checked={optInConfirmed}
              onChange={(e) => setOptInConfirmed(e.target.checked)}
              className="mt-0.5 accent-red-600"
            />
            <span className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {t('optInCheckboxText')}
            </span>
          </label>

          {status?.type === 'err' && (
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">{status.text}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-zinc-500">{t('optInWithdrawalNote')}</p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? t('optInSubmitting') : t('optInSubmit')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
