'use client';

import { useState } from 'react';
import { Link } from '@/i18n/routing';
import { Database, Headphones, Store, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLocale } from 'next-intl';

export function BusinessModelsSection() {
  const locale = useLocale();
  const isDe = locale === 'de';
  const [selected, setSelected] = useState<'A' | 'B' | 'C'>('A');

  const models = {
    A: {
      code: 'Option A',
      title: isDe ? 'Eigene Filedatenbank' : 'Own File Database',
      cost: isDe ? '1 Credit (5 €) / File' : '1 Credit (€5) / file',
      icon: Database,
      headline: isDe
        ? 'Nutze deine eigenen Files & WinOLS LUA bei minimalen Plattformkosten.'
        : 'Deliver From Your Own Library & WinOLS LUA at €5 per File.',
      summary: isDe
        ? 'Lade deine bestehenden Lösungen manuell hoch oder synchronisiere deine lokale WinOLS-Datenbank automatisch über den TunerPortal Interceptor. Bei jedem abgeschlossenen Kundendownload fällt lediglich 1 Credit (5 € zzgl. MwSt.) an.'
        : 'Upload your tuning solutions manually or sync your local WinOLS project library via the TunerPortal Interceptor. Every completed customer download deducts just 1 Credit (€5 excl. VAT) while your customer pays you directly.',
      bullets: isDe
        ? [
            'Eigene Lösungen & WinOLS LUA Integration',
            'Automatisierte 24/7-Dateiauslieferung',
            'Deine eigenen Verkaufspreise & Margen',
            '1 Credit (5 € zzgl. MwSt.) je abgeschlossenem Download',
          ]
        : [
            'Own solutions & WinOLS LUA synchronization',
            'Automated 24/7 customer delivery',
            '100% control over selling prices & margins',
            '1 Credit (€5 excl. VAT) per completed download',
          ],
      href: '/winols-automation',
      cta: isDe ? 'WinOLS-Anbindung entdecken' : 'Explore WinOLS Automation',
    },
    B: {
      code: 'Option B',
      title: 'Auto Managed',
      cost: isDe ? 'Master-File-Tarif (3–12 CRD)' : 'Master File rates (3–12 CRD)',
      icon: Headphones,
      headline: isDe
        ? 'Unser Team bearbeitet Dateien & Support direkt unter deiner Marke.'
        : 'Our Technicians Fulfill Orders & Support Under Your Brand.',
      summary: isDe
        ? 'Perfekt für den Einstieg ohne eigene Datenbank, während des Urlaubs oder bei Auftragsspitzen: Aktiviere Auto Managed mit einem Klick – das TunerPortal-Team übernimmt Dateibearbeitung und auftragsbezogenen Support im Namen deiner Firma.'
        : 'Ideal when launching without a file library, covering holidays, or handling peak volume: toggle Auto Managed on with one click and the TunerPortal team processes files and order support in your company name.',
      bullets: isDe
        ? [
            'Dateibearbeitung durch das TunerPortal-Team',
            'Kundenkommunikation im Namen deiner Firma',
            'Jederzeit mit einem Klick aktivier- oder pausierbar',
            'Ideal für Einsteiger, Urlaubszeiten & Spitzenlast',
          ]
        : [
            'Processed by experienced TunerPortal technicians',
            'Customer communication under your brand identity',
            'Toggle on or off anytime with one click',
            'Built for beginners, holidays & peak demand',
          ],
      href: '/auto-managed-file-service',
      cta: isDe ? 'Auto Managed ansehen' : 'Explore Auto Managed',
    },
    C: {
      code: 'Option C',
      title: 'Marketplace',
      cost: isDe ? 'Ab 3 Credits (15 €) · Auto-Transfer' : 'From 3 Credits (€15) · Auto-Transfer',
      icon: Store,
      headline: isDe
        ? 'Eigene Files + gezielter Einzeleinkauf mit dauerhaftem Auto-Transfer.'
        : 'Mix Own Files With On-Demand Purchases & Permanent Auto-Transfer.',
      summary: isDe
        ? 'Nutze deine eigene Datenbank für den Alltag und übergib einzelne fehlende Fahrzeuge per „Handed Off“ an den Marketplace. Jede gekaufte AI-Lösung geht automatisch dauerhaft in deine eigene Datenbank über – beim nächsten Mal zahlst du nur noch 1 Credit (5 €).'
        : 'Handle everyday vehicles in-house and forward individual missing ECUs via Handed Off to the Marketplace. Every purchased AI solution transfers permanently into your own database for €5 reuse next time.',
      bullets: isDe
        ? [
            'Eigene & zugekaufte Lösungen je Auftrag kombinieren',
            'Auto-Transfer: Gekaufte AI-Lösungen gehören dauerhaft dir',
            'Wiederverwendung danach nur 1 Credit (5 €)',
            'Transparente Kombinationstarife je Fahrzeugklasse',
          ]
        : [
            'Decide per individual order: own DB or Marketplace',
            'Auto-Transfer: Purchased AI solutions stay in your DB forever',
            'Subsequent reuse costs only 1 Credit (€5)',
            'Clear credit pricing per vehicle category & bundle',
          ],
      href: '/tuning-file-marketplace',
      cta: isDe ? 'Marketplace entdecken' : 'Explore Marketplace',
    },
  };

  const active = models[selected];
  const ActiveIcon = active.icon;

  const comparisonRows = [
    {
      label: isDe ? 'Eigene Filedatenbank nötig' : 'Own file database required',
      a: isDe ? 'Ja (Upload / WinOLS)' : 'Yes (Upload / WinOLS)',
      b: isDe ? 'Nein' : 'No',
      c: isDe ? 'Optional (Hybrid)' : 'Optional (Hybrid)',
    },
    {
      label: isDe ? 'Bearbeitung der Datei' : 'File fulfillment',
      a: isDe ? 'Dein Team / WinOLS LUA' : 'Your team / WinOLS LUA',
      b: isDe ? 'TunerPortal-Techniker' : 'TunerPortal technicians',
      c: isDe ? 'Du oder Marketplace' : 'You or Marketplace',
    },
    {
      label: isDe ? 'Plattformkosten / File' : 'Platform cost / file',
      a: '1 Credit (5 €)',
      b: '3–12 Credits',
      c: isDe ? 'Nur bei Zukauf (3–12 CRD)' : 'On demand (3–12 CRD)',
    },
    {
      label: isDe ? 'Auto-Transfer in deine DB' : 'Auto-Transfer to your DB',
      a: isDe ? 'Eigener Bestand' : 'Own database',
      b: isDe ? 'Inklusive' : 'Included',
      c: isDe ? 'Dauerhaft (danach 1 CRD)' : 'Permanent (1 CRD reuse)',
    },
    {
      label: isDe ? 'Kundenzahlungen' : 'Customer payments',
      a: isDe ? '100 % direkt an dich' : '100% directly to you',
      b: isDe ? '100 % direkt an dich' : '100% directly to you',
      c: isDe ? '100 % direkt an dich' : '100% directly to you',
    },
  ];

  return (
    <section className="py-24 lg:py-32 bg-white dark:bg-[#060608] border-b border-zinc-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400">
                04 /
              </span>
              <span className="h-px w-8 bg-zinc-300 dark:bg-white/20" />
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                {isDe ? 'Drei flexible Betriebsmodelle' : 'Three Flexible Business Models'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white leading-[1.06]">
              {isDe
                ? 'Eigene Datenbank, Auto Managed oder Marketplace.'
                : 'Own Database, Auto Managed, or Marketplace.'}
            </h2>
          </div>

          {/* Interactive Model Switcher Tabs */}
          <div className="inline-flex p-1.5 rounded-2xl bg-zinc-100 dark:bg-[#121217] border border-zinc-200 dark:border-white/10 self-start lg:self-auto">
            {(['A', 'B', 'C'] as const).map((key) => {
              const m = models[key];
              const isAct = selected === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isAct
                      ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-70 me-1.5">{key}</span>
                  {m.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Active Model Feature Stage */}
        <div className="rounded-3xl bg-zinc-50 dark:bg-[#101015] border border-zinc-200 dark:border-white/10 p-7 sm:p-10 mb-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center transition-all">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-600/10 text-red-700 dark:text-red-400 font-mono text-xs font-semibold">
                <ActiveIcon className="w-3.5 h-3.5" />
                {active.code} · {active.title}
              </span>
              <span className="font-mono text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                {active.cost}
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              {active.headline}
            </h3>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {active.summary}
            </p>
            <div className="pt-2">
              <Link
                href={active.href as any}
                className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline"
              >
                {active.cta}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#16161c] border border-zinc-200 dark:border-white/10 space-y-3">
            {active.bullets.map((b) => (
              <div key={b} className="flex items-start gap-2.5 text-sm text-zinc-800 dark:text-zinc-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Clean Hairline Comparison Matrix */}
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0e0e12]">
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-white/10 text-xs font-mono uppercase tracking-wider text-zinc-500">
                <th className="py-4 px-5 text-start font-semibold">
                  {isDe ? 'Vergleich' : 'Comparison'}
                </th>
                <th
                  className={`py-4 px-5 text-start font-bold cursor-pointer ${
                    selected === 'A' ? 'text-red-600 dark:text-red-400' : 'text-zinc-900 dark:text-white'
                  }`}
                  onClick={() => setSelected('A')}
                >
                  A · {isDe ? 'Eigene DB' : 'Own File DB'}
                </th>
                <th
                  className={`py-4 px-5 text-start font-bold cursor-pointer ${
                    selected === 'B' ? 'text-red-600 dark:text-red-400' : 'text-zinc-900 dark:text-white'
                  }`}
                  onClick={() => setSelected('B')}
                >
                  B · Auto Managed
                </th>
                <th
                  className={`py-4 px-5 text-start font-bold cursor-pointer ${
                    selected === 'C' ? 'text-red-600 dark:text-red-400' : 'text-zinc-900 dark:text-white'
                  }`}
                  onClick={() => setSelected('C')}
                >
                  C · Marketplace
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80 dark:divide-white/10">
              {comparisonRows.map((row) => (
                <tr key={row.label} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-5 font-medium text-zinc-900 dark:text-zinc-100">
                    {row.label}
                  </td>
                  <td className={`py-3.5 px-5 ${selected === 'A' ? 'font-semibold text-zinc-950 dark:text-white bg-red-500/[0.04]' : 'text-zinc-600 dark:text-zinc-400'}`}>
                    {row.a}
                  </td>
                  <td className={`py-3.5 px-5 ${selected === 'B' ? 'font-semibold text-zinc-950 dark:text-white bg-red-500/[0.04]' : 'text-zinc-600 dark:text-zinc-400'}`}>
                    {row.b}
                  </td>
                  <td className={`py-3.5 px-5 ${selected === 'C' ? 'font-semibold text-zinc-950 dark:text-white bg-red-500/[0.04]' : 'text-zinc-600 dark:text-zinc-400'}`}>
                    {row.c}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
