import { getLocale } from 'next-intl/server';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import {
  Terminal,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Cpu,
  Clock,
  FolderCog,
  PlayCircle,
  ChevronRight,
} from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { FaqAccordion } from '@/components/FaqAccordion';
import { getWhatsAppUrl } from '@/config/site';
import { buildBreadcrumbSchema, buildFaqSchema, buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isDe = locale === 'de';
  return buildPageMetadata({
    locale,
    path: '/winols-automation',
    title: isDe
      ? 'WinOLS Automation & LUA Integration | TunerPortal'
      : 'WinOLS Automation & LUA Integration | TunerPortal',
    description: isDe
      ? 'Verbinde deine lokale WinOLS-Datenbank per TunerPortal WinOLS Interceptor & LUA Plugin. Automatischer Projektabgleich, Export und Rücklieferung an dein White-Label-Portal.'
      : 'Connect your local WinOLS database to your white-label portal via the TunerPortal WinOLS Interceptor & LUA Plugin. Automated project matching, .bin export, and customer delivery.',
    keywords: [
      'WinOLS Automation',
      'WinOLS LUA Plugin',
      'WinOLS Integration',
      'WinOLS File Service',
      'Automated ECU File Service',
    ],
  });
}

export default async function WinolsAutomationPage() {
  const locale = await getLocale();
  const isDe = locale === 'de';
  const whatsappUrl = getWhatsAppUrl(locale);

  const faqs = isDe
    ? [
        {
          q: 'Welche WinOLS-Voraussetzungen und Lizenzen werden benötigt?',
          a: 'Du benötigst eine lokal installierte, gültige WinOLS-Lizenz auf einem Windows-PC oder Windows-Server (mit Zugriff auf deine winols.exe sowie deinen WinOLS-Projektordner / Workfiles). WinOLS-Lizenzen werden direkt von EVC electronic erworben und sind nicht im TunerPortal enthalten.',
        },
        {
          q: 'Wie wird der WinOLS Interceptor / das LUA-Plugin heruntergeladen?',
          a: 'Nach dem Login in dein eigenes TunerPortal Admin-Dashboard steht dir der aktuelle TunerPortal Interceptor direkt im Portal zum Download bereit. Du hinterlegst dort lediglich deinen Tenant Slug, den Pfad zur winols.exe, deinen Projektordner und deine Lösungsnamen.',
        },
        {
          q: 'Was passiert, wenn WinOLS kein passendes Projekt findet oder abstürzt?',
          a: 'Der Interceptor arbeitet mit einem einstellbaren Ähnlichkeits-Schwellenwert (Standard: 80 %) sowie einem 2-Minuten-Timeout-Schutz. Wird kein passendes Projekt gefunden oder reagiert WinOLS nicht, wird der Auftrag sauber abgebrochen und als reguläres Ticket in deinem Admin-Dashboard bereitgestellt – keine Endlosschleifen, kein verlorener Auftrag.',
        },
        {
          q: 'Was kostet ein automatisiertes File aus meiner eigenen WinOLS-Datenbank?',
          a: 'Für jede über deine eigene Datenbank bzw. WinOLS LUA ausgelieferte Datei wird lediglich 1 Credit (5 € zzgl. MwSt.) von deinem Betreiberguthaben abgezogen. Deine Kunden bezahlen direkt an dich zu deinen eigenen Preisen.',
        },
      ]
    : [
        {
          q: 'What WinOLS requirements and licenses are needed?',
          a: 'You need a licensed local WinOLS installation running on Windows (PC or Windows Server) with access to winols.exe and your WinOLS project/workfiles directory. WinOLS licenses are obtained directly from EVC electronic and are not included with TunerPortal.',
        },
        {
          q: 'Where do I download the WinOLS Interceptor / LUA Plugin?',
          a: 'Once your TunerPortal is active, you can download the WinOLS Interceptor directly from inside your Admin Dashboard. Configuration takes four entries: your Tenant Slug, path to winols.exe, path to your WinOLS workfiles folder, and your exact solution names.',
        },
        {
          q: 'What happens if WinOLS cannot find a matching project or freezes?',
          a: 'The Interceptor uses your configurable similarity threshold (default 80%) and a 2-minute timeout & anti-loop guard. If no matching project is found or WinOLS stalls, the job safely times out and creates a manual ticket in your Admin Dashboard so no customer order is lost.',
        },
        {
          q: 'How much does a file delivered from my own WinOLS database cost?',
          a: 'Every completed download delivered from your own database via WinOLS LUA deducts just 1 Credit (€5 excl. VAT) from your operator balance. Your customer pays you directly at your own pricing.',
        },
      ];

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `/${locale}` },
    { name: 'Integrations', url: `/${locale}/features` },
    { name: 'WinOLS Automation', url: `/${locale}/winols-automation` },
  ]);
  const faqSchema = buildFaqSchema(faqs.map((f) => ({ question: f.q, answer: f.a })));

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <SiteNav />

      <main>
        {/* Hero */}
        <section className="pt-14 pb-20 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6">
              <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-zinc-900 dark:text-white font-medium">WinOLS Automation</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-mono font-semibold text-red-600 dark:text-red-400">
                  <Terminal className="w-3.5 h-3.5" />
                  WinOLS Interceptor & LUA Plugin
                </span>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-[1.08]">
                  {isDe
                    ? 'WinOLS Automation & LUA Integration für dein Tuning-Portal'
                    : 'WinOLS Automation & LUA Integration for Your File Service'}
                </h1>
                <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {isDe
                    ? 'Verbinde dein lokales WinOLS direkt mit deinem White-Label-Kundenportal. Der TunerPortal Interceptor automatisiert Download, Projektsuche, Mappack-Übertragung, .bin-Export und Rück-Upload – ohne manuelle LUA-Skriptpflege.'
                    : 'Connect your local WinOLS installation directly to your white-label portal. The TunerPortal Interceptor automates file download, project matching, mappack transfer, .bin export, and return upload without fragile hand-coded LUA scripts.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors"
                  >
                    {isDe ? 'Kostenloses Portal erstellen' : 'Create Your Free Portal'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/demo"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 font-semibold text-sm text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-white/10 transition-colors"
                  >
                    <PlayCircle className="w-4 h-4 text-red-600" />
                    Live Demo
                  </Link>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-[#111114] shadow-2xl">
                  <Image
                    src="/screenshots/interceptor/dashbord.png"
                    alt="TunerPortal WinOLS Interceptor Live Dashboard showing tenant slug status and job monitor"
                    width={1600}
                    height={950}
                    className="w-full h-auto block"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How Dual Automation Works */}
        <section className="py-20 border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-12">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white mb-3">
                {isDe ? 'Wie der WinOLS-Workflow in der Praxis läuft' : 'How the WinOLS Automation Workflow Runs'}
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                {isDe
                  ? 'Klare, überprüfbare Ablaufkette mit automatischer Fehlerabsicherung – deine lokale WinOLS-Datenbank bleibt vollständig auf deinem eigenen Rechner.'
                  : 'A deterministic pipeline with built-in timeout guards — your local WinOLS project library stays securely on your own Windows machine.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  step: '01',
                  icon: Cpu,
                  title: isDe ? 'Slug-Überwachung (alle 25 Sek.)' : 'Tenant Slug Polling (every 25s)',
                  desc: isDe
                    ? 'Der Interceptor prüft deinen gesicherten Tenant-Ordner automatisch auf neue Kunden-Uploads.'
                    : 'The Interceptor securely monitors your dedicated tenant folder for new customer ECU uploads.',
                },
                {
                  step: '02',
                  icon: Terminal,
                  title: isDe ? 'Verschlüsseltes LUA-Skript' : 'Encrypted LUA Execution',
                  desc: isDe
                    ? 'Importiert die Datei in WinOLS, sucht ähnliche Projekte (ab deinem % Schwellenwert, Standard 80 %) und überträgt passende Mappacks.'
                    : 'Imports the original read into WinOLS, searches projects matching your threshold (default 80%), and transfers matching mappacks.',
                },
                {
                  step: '03',
                  icon: FolderCog,
                  title: isDe ? 'Auto-Export & Custom Renames' : 'Auto-Export & Custom Renaming',
                  desc: isDe
                    ? 'Exportiert fertige Versionen als .bin, wendet deine individuellen Namensregeln an und lädt sie zurück ins Portal.'
                    : 'Exports generated versions as .bin files, applies your custom renaming rules, and uploads them back to your portal.',
                },
                {
                  step: '04',
                  icon: Clock,
                  title: isDe ? 'Timeout & Ticket-Fallback' : 'Timeout & Ticket Fallback',
                  desc: isDe
                    ? 'Findet WinOLS kein passendes Projekt oder überschreitet 2 Minuten, entsteht automatisch ein Ticket für die manuelle Bearbeitung.'
                    : 'If no match exists or processing exceeds 2 minutes, the job safely aborts and opens a manual ticket in your Admin Dashboard.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.step} className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs font-bold text-red-600">{card.step}</span>
                      <Icon className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white mb-2">
                      {card.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Real Configuration Screenshots & Requirements */}
        <section className="py-20 bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <h2 className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
                {isDe ? 'Einrichtung & technische Voraussetzungen' : 'Setup & Technical Requirements'}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {isDe
                  ? 'Die Einrichtung im Interceptor umfasst vier Felder. Alle temporären Arbeitsdateien bleiben sauber im Windows-%APPDATA%-Verzeichnis.'
                  : 'Configuration takes four settings inside the Interceptor app. All temporary scripts and downloads stay cleanly inside Windows %APPDATA%.'}
              </p>

              <ul className="space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
                {[
                  isDe
                    ? 'Tenant Slug: Dein Portal-Bezeichner zur Verbindung mit deinem Admin-Panel'
                    : 'Tenant Slug: Your portal identifier linking your local PC to your portal',
                  isDe
                    ? 'WinOLS Exe-Pfad: z. B. C:\\Program Files (x86)\\EVC\\WinOLS\\winols.exe'
                    : 'WinOLS Executable Path: e.g. C:\\Program Files (x86)\\EVC\\WinOLS\\winols.exe',
                  isDe
                    ? 'WinOLS Workfiles-Pfad: Ordner deiner .ols-Projekte & Mappacks'
                    : 'WinOLS Workfiles Path: Folder containing your .ols projects & mappacks',
                  isDe
                    ? 'Lösungsnamen: Exakte Bezeichnung deiner Versionen (z. B. Stage 1, DPF OFF, EGR OFF)'
                    : 'Solution Names: Exact names matching your WinOLS versions (e.g. Stage 1, DPF OFF)',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 text-xs text-zinc-600 dark:text-zinc-400 space-y-1.5">
                <p className="font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-red-600" />
                  {isDe ? 'Lizenz- & Unabhängigkeitshinweis' : 'License & Independence Note'}
                </p>
                <p>
                  {isDe
                    ? 'WinOLS ist eine Software der EVC electronic GmbH. Eine gültige WinOLS-Lizenz ist erforderlich. TunerPortal bietet eine technische Schnittstelle über den Interceptor und beansprucht keine unbestätigte offizielle Partnerschaft.'
                    : 'WinOLS is software by EVC electronic GmbH. A valid WinOLS license is required. TunerPortal provides technical workflow integration via the Interceptor and makes no unconfirmed official partnership claims.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/winols-interceptor"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 hover:underline"
                >
                  {isDe ? 'Zum vollständigen Interceptor-Handbuch →' : 'Read full Interceptor manual →'}
                </Link>
                <Link
                  href="/evc-reseller-portal"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:underline"
                >
                  {isDe ? 'Unterschied zu EVC Reseller →' : 'Compare with EVC Reseller →'}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-5">
              <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 shadow-lg bg-[#111114]">
                <Image
                  src="/screenshots/interceptor/settings1.png"
                  alt="WinOLS Interceptor main settings: Tenant Slug, WinOLS exe path, workfiles path, similarity threshold"
                  width={1400}
                  height={850}
                  className="w-full h-auto block"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 shadow-lg bg-[#111114]">
                <Image
                  src="/screenshots/interceptor/settings2.png"
                  alt="WinOLS Interceptor custom renaming rules and solution configuration"
                  width={1400}
                  height={850}
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-bold text-zinc-950 dark:text-white text-center mb-10">
              {isDe ? 'Häufige Fragen zur WinOLS-Integration' : 'WinOLS Integration FAQ'}
            </h2>
            <FaqAccordion items={faqs} />
          </div>
        </section>
      </main>
    </div>
  );
}
