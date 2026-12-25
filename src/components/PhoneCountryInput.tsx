'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Phone, Search } from 'lucide-react';

export interface DialCountry {
  iso: string;
  label: string;
  dial: string;
  aliases?: string;
}

export const DIAL_COUNTRIES: DialCountry[] = [
  { iso: 'LU', label: 'Luxembourg', dial: '+352', aliases: 'Luxemburg Lëtzebuerg' },
  { iso: 'DE', label: 'Germany', dial: '+49', aliases: 'Deutschland Allemagne' },
  { iso: 'AT', label: 'Austria', dial: '+43', aliases: 'Österreich Oesterreich Autriche' },
  { iso: 'CH', label: 'Switzerland', dial: '+41', aliases: 'Schweiz Suisse Svizzera' },
  { iso: 'FR', label: 'France', dial: '+33', aliases: 'Frankreich Francia' },
  { iso: 'BE', label: 'Belgium', dial: '+32', aliases: 'Belgien Belgique België' },
  { iso: 'NL', label: 'Netherlands', dial: '+31', aliases: 'Niederlande Holland Nederland' },
  { iso: 'GB', label: 'United Kingdom', dial: '+44', aliases: 'UK Großbritannien England' },
  { iso: 'IE', label: 'Ireland', dial: '+353', aliases: 'Irland' },
  { iso: 'IT', label: 'Italy', dial: '+39', aliases: 'Italien Italia' },
  { iso: 'ES', label: 'Spain', dial: '+34', aliases: 'Spanien España' },
  { iso: 'PT', label: 'Portugal', dial: '+351' },
  { iso: 'PL', label: 'Poland', dial: '+48', aliases: 'Polen Polska' },
  { iso: 'CZ', label: 'Czechia', dial: '+420', aliases: 'Tschechien Czech Republic' },
  { iso: 'SK', label: 'Slovakia', dial: '+421', aliases: 'Slowakei' },
  { iso: 'HU', label: 'Hungary', dial: '+36', aliases: 'Ungarn' },
  { iso: 'RO', label: 'Romania', dial: '+40', aliases: 'Rumänien' },
  { iso: 'BG', label: 'Bulgaria', dial: '+359', aliases: 'Bulgarien' },
  { iso: 'HR', label: 'Croatia', dial: '+385', aliases: 'Kroatien Hrvatska' },
  { iso: 'SI', label: 'Slovenia', dial: '+386', aliases: 'Slowenien' },
  { iso: 'RS', label: 'Serbia', dial: '+381', aliases: 'Serbien' },
  { iso: 'BA', label: 'Bosnia & Herzegovina', dial: '+387', aliases: 'Bosnien' },
  { iso: 'GR', label: 'Greece', dial: '+30', aliases: 'Griechenland' },
  { iso: 'TR', label: 'Turkey', dial: '+90', aliases: 'Türkei Türkiye' },
  { iso: 'DK', label: 'Denmark', dial: '+45', aliases: 'Dänemark' },
  { iso: 'SE', label: 'Sweden', dial: '+46', aliases: 'Schweden Sverige' },
  { iso: 'NO', label: 'Norway', dial: '+47', aliases: 'Norwegen Norge' },
  { iso: 'FI', label: 'Finland', dial: '+358', aliases: 'Finnland' },
  { iso: 'EE', label: 'Estonia', dial: '+372', aliases: 'Estland' },
  { iso: 'LV', label: 'Latvia', dial: '+371', aliases: 'Lettland' },
  { iso: 'LT', label: 'Lithuania', dial: '+370', aliases: 'Litauen' },
  { iso: 'UA', label: 'Ukraine', dial: '+380' },
  { iso: 'RU', label: 'Russia', dial: '+7', aliases: 'Russland' },
  { iso: 'US', label: 'United States', dial: '+1', aliases: 'USA Vereinigte Staaten' },
  { iso: 'CA', label: 'Canada', dial: '+1', aliases: 'Kanada' },
  { iso: 'MX', label: 'Mexico', dial: '+52', aliases: 'Mexiko' },
  { iso: 'BR', label: 'Brazil', dial: '+55', aliases: 'Brasilien Brasil' },
  { iso: 'AR', label: 'Argentina', dial: '+54', aliases: 'Argentinien' },
  { iso: 'CL', label: 'Chile', dial: '+56' },
  { iso: 'CO', label: 'Colombia', dial: '+57', aliases: 'Kolumbien' },
  { iso: 'PE', label: 'Peru', dial: '+51' },
  { iso: 'AE', label: 'United Arab Emirates', dial: '+971', aliases: 'UAE Dubai VAE' },
  { iso: 'SA', label: 'Saudi Arabia', dial: '+966', aliases: 'Saudi-Arabien' },
  { iso: 'QA', label: 'Qatar', dial: '+974', aliases: 'Katar' },
  { iso: 'KW', label: 'Kuwait', dial: '+965' },
  { iso: 'BH', label: 'Bahrain', dial: '+973' },
  { iso: 'OM', label: 'Oman', dial: '+968' },
  { iso: 'EG', label: 'Egypt', dial: '+20', aliases: 'Ägypten' },
  { iso: 'MA', label: 'Morocco', dial: '+212', aliases: 'Marokko' },
  { iso: 'ZA', label: 'South Africa', dial: '+27', aliases: 'Südafrika' },
  { iso: 'AU', label: 'Australia', dial: '+61', aliases: 'Australien' },
  { iso: 'NZ', label: 'New Zealand', dial: '+64', aliases: 'Neuseeland' },
  { iso: 'JP', label: 'Japan', dial: '+81' },
  { iso: 'KR', label: 'South Korea', dial: '+82', aliases: 'Südkorea' },
  { iso: 'CN', label: 'China', dial: '+86' },
  { iso: 'IN', label: 'India', dial: '+91', aliases: 'Indien' },
  { iso: 'SG', label: 'Singapore', dial: '+65', aliases: 'Singapur' },
  { iso: 'MY', label: 'Malaysia', dial: '+60' },
  { iso: 'TH', label: 'Thailand', dial: '+66' },
  { iso: 'ID', label: 'Indonesia', dial: '+62', aliases: 'Indonesien' },
  { iso: 'IL', label: 'Israel', dial: '+972' },
  { iso: 'CY', label: 'Cyprus', dial: '+357', aliases: 'Zypern' },
  { iso: 'MT', label: 'Malta', dial: '+356' },
  { iso: 'IS', label: 'Iceland', dial: '+354', aliases: 'Island' },
  { iso: 'LI', label: 'Liechtenstein', dial: '+423' },
  { iso: 'MC', label: 'Monaco', dial: '+377' },
  { iso: 'AD', label: 'Andorra', dial: '+376' },
  { iso: 'AL', label: 'Albania', dial: '+355', aliases: 'Albanien' },
  { iso: 'MK', label: 'North Macedonia', dial: '+389', aliases: 'Nordmazedonien' },
  { iso: 'ME', label: 'Montenegro', dial: '+382' },
  { iso: 'XK', label: 'Kosovo', dial: '+383' },
];

// Longest dial prefix first so +352 matches before +3, +49 before +4, etc.
const DIAL_BY_LENGTH = [...DIAL_COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);

export function findDialByCountryIso(iso?: string | null): DialCountry | undefined {
  if (!iso) return undefined;
  return DIAL_COUNTRIES.find((c) => c.iso === iso.toUpperCase());
}

export function parsePhoneNumber(
  rawPhone?: string | null,
  fallbackIso?: string | null
): { dialCountry: DialCountry; localNumber: string } {
  const defaultCountry =
    findDialByCountryIso(fallbackIso) ||
    findDialByCountryIso('LU') ||
    DIAL_COUNTRIES[0];

  const trimmed = (rawPhone || '').trim();
  if (!trimmed) {
    return { dialCountry: defaultCountry, localNumber: '' };
  }

  // Normalize leading 00 to +
  const normalized = trimmed.startsWith('00') ? `+${trimmed.slice(2)}` : trimmed;

  if (normalized.startsWith('+')) {
    const compact = normalized.replace(/[\s\-()]/g, '');
    const matched = DIAL_BY_LENGTH.find((c) => compact.startsWith(c.dial));
    if (matched) {
      // Remove matched prefix from original string preserving user spacing if clean
      const rest = normalized.slice(matched.dial.length).replace(/^[\s\-()]+/, '');
      return { dialCountry: matched, localNumber: rest };
    }
  }

  return { dialCountry: defaultCountry, localNumber: trimmed };
}

export function formatInternationalPhone(dialCountry: DialCountry, localNumber: string): string {
  const cleaned = localNumber.trim().replace(/^0+/, '');
  if (!cleaned) return '';
  return `${dialCountry.dial} ${cleaned}`;
}

function CountryFlag({ iso, label }: { iso: string; label: string }) {
  return (
    <img
      src={`/flags/${iso.toLowerCase()}.svg`}
      alt={label}
      width={20}
      height={14}
      className="w-5 h-3.5 object-cover rounded-[2px] border border-white/15 shrink-0 shadow-xs"
      loading="lazy"
    />
  );
}

interface PhoneCountryInputProps {
  dialCountry: DialCountry;
  onDialCountryChange: (c: DialCountry) => void;
  localNumber: string;
  onLocalNumberChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
}

export function PhoneCountryInput({
  dialCountry,
  onDialCountryChange,
  localNumber,
  onLocalNumberChange,
  placeholder = '661 293 088',
  required = true,
}: PhoneCountryInputProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DIAL_COUNTRIES;
    return DIAL_COUNTRIES.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        (c.aliases && c.aliases.toLowerCase().includes(q)) ||
        c.dial.includes(q) ||
        c.iso.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      const id = window.setTimeout(() => searchRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow only digits, spaces, hyphens, parentheses
    const cleaned = e.target.value.replace(/[^\d\s\-()]/g, '');
    onLocalNumberChange(cleaned);
  };

  return (
    <div ref={rootRef} className="relative">
      <div className="flex gap-2">
        {/* Country Dial Code Picker with Real SVG Flag */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`Country code ${dialCountry.label} ${dialCountry.dial}`}
          className="flex items-center justify-between gap-2 bg-black/50 border border-white/10 hover:border-white/25 px-3 py-2.5 sm:py-3 rounded-xl text-sm text-white shrink-0 min-w-[116px] focus:outline-none focus:border-red-500/60 transition-all"
        >
          <span className="flex items-center gap-2">
            <CountryFlag iso={dialCountry.iso} label={dialCountry.label} />
            <span className="font-mono font-semibold text-white">{dialCountry.dial}</span>
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Local Mobile Number Input */}
        <div className="relative flex-1 min-w-0">
          <Phone className="w-4 h-4 text-zinc-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="tel"
            inputMode="tel"
            required={required}
            minLength={5}
            value={localNumber}
            onChange={handleNumberChange}
            placeholder={placeholder}
            aria-label="Mobile phone number"
            className="w-full bg-black/50 border border-white/10 ps-10 pe-4 py-2.5 sm:py-3 rounded-xl text-white text-sm font-mono focus:outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/40 transition-all placeholder:text-zinc-600 placeholder:font-sans"
          />
        </div>
      </div>

      {open && (
        <div className="absolute z-50 mt-2 w-72 sm:w-80 rounded-xl border border-white/15 bg-[#0c0c10]/98 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="p-2 border-b border-white/10">
            <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-lg px-3">
              <Search className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Luxemburg, +352, Germany..."
                className="w-full bg-transparent py-2 text-sm text-white focus:outline-none placeholder:text-zinc-600"
              />
            </div>
          </div>
          <ul className="max-h-60 overflow-y-auto py-1" role="listbox">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-sm text-zinc-500 text-center">No matches</li>
            ) : (
              filtered.map((c) => {
                const active = c.iso === dialCountry.iso;
                return (
                  <li key={c.iso}>
                    <button
                      type="button"
                      onClick={() => {
                        onDialCountryChange(c);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-sm text-start transition-colors ${
                        active
                          ? 'bg-red-600/20 text-white font-semibold'
                          : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <CountryFlag iso={c.iso} label={c.label} />
                        <span className="truncate">{c.label}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 font-mono text-xs text-zinc-400">
                        {c.dial}
                        {active && <Check className="w-3.5 h-3.5 text-red-400" />}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
