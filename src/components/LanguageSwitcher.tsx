'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from '@/i18n/routing';
import { useLocale } from 'next-intl';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

const LOCALES = [
  { code: 'en', name: 'English', short: 'EN' },
  { code: 'de', name: 'Deutsch', short: 'DE' },
  { code: 'fr', name: 'Français', short: 'FR' },
  { code: 'es', name: 'Español', short: 'ES' },
  { code: 'it', name: 'Italiano', short: 'IT' },
  { code: 'nl', name: 'Nederlands', short: 'NL' },
  { code: 'pt', name: 'Português', short: 'PT' },
  { code: 'no', name: 'Norsk', short: 'NO' },
  { code: 'sv', name: 'Svenska', short: 'SV' },
  { code: 'ru', name: 'Русский', short: 'RU' },
  { code: 'ar', name: 'العربية', short: 'AR' },
  { code: 'zh', name: '中文', short: 'ZH' },
];

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const current = LOCALES.find((l) => l.code === locale) || LOCALES[0];

  const handleSelect = (code: string) => {
    setOpen(false);
    if (code === locale) return;
    trackEvent('language_change', { from_locale: locale, target_locale: code });
    try {
      router.replace(pathname as any, { locale: code });
    } catch {
      // Fallback for dynamic or unmapped subpaths so switching works everywhere
      const cleanPath = window.location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '';
      window.location.assign(`/${code}${cleanPath}${window.location.search}`);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white bg-zinc-100/80 dark:bg-white/5 hover:bg-zinc-200/70 dark:hover:bg-white/10 border border-zinc-200/80 dark:border-white/10 transition-colors"
      >
        <Globe className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
        <span>{current.short}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute top-full end-0 mt-2 w-44 max-h-80 overflow-y-auto bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-xl shadow-xl shadow-black/10 dark:shadow-black/50 p-1.5 z-50"
        >
          {LOCALES.map((l) => {
            const active = l.code === locale;
            return (
              <button
                key={l.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(l.code)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-400 font-semibold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5'
                }`}
              >
                <span>{l.name}</span>
                {active && <Check className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
