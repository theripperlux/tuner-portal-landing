'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '@/data/faqData';
import { FaqAccordion } from '@/components/FaqAccordion';

export function FaqPageClient({ locale }: { locale: string }) {
  const isDe = locale === 'de';
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = FAQ_ITEMS.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (!normalizedQuery) return true;
    const q = (isDe ? item.qDe : item.qEn).toLowerCase();
    const a = (isDe ? item.aDe : item.aEn).toLowerCase();
    return q.includes(normalizedQuery) || a.includes(normalizedQuery);
  });

  return (
    <div className="space-y-8">
      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isDe ? 'Fragen durchsuchen (z. B. WinOLS, Domain, Credits)...' : 'Search questions (e.g. WinOLS, domain, credits)...'}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 text-sm text-zinc-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600/30 focus:border-red-600"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                category === cat.id
                  ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 border-zinc-950 dark:border-white'
                  : 'bg-white dark:bg-[#111114] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/10 hover:border-zinc-400'
              }`}
            >
              {isDe ? cat.labelDe : cat.labelEn}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 text-sm text-zinc-500">
          {isDe ? 'Keine passenden Fragen gefunden.' : 'No matching questions found.'}
        </div>
      ) : (
        <FaqAccordion
          items={filtered.map((f) => ({
            q: isDe ? f.qDe : f.qEn,
            a: isDe ? f.aDe : f.aEn,
          }))}
        />
      )}
    </div>
  );
}
