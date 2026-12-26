import { AlertTriangle, CheckCircle2, Globe, Mail, ShieldCheck } from 'lucide-react';

type Option = {
  badge: string;
  title: string;
  example: string;
  record: string;
  host: string;
  note: string;
};

/**
 * Explains the two portal addresses and both ways to connect them
 * (subdomain → CNAME, main domain → A record). The exact DNS values are
 * sent by email after approval, so none are printed here.
 */
export function DomainSetupGuide({ isDe }: { isDe: boolean }) {
  const options: Option[] = [
    {
      badge: isDe ? 'Option A' : 'Option A',
      title: isDe ? 'Subdomain' : 'Subdomain',
      example: 'portal.yourname.com · admin.yourname.com',
      record: 'CNAME',
      host: isDe ? 'Name = die Subdomain (z. B. „portal“)' : 'Name = the subdomain (e.g. "portal")',
      note: isDe
        ? 'Empfohlen, wenn auf deiner Hauptdomain bereits deine Website läuft – sie bleibt unverändert.'
        : 'Recommended when your website already runs on your main domain — it stays untouched.',
    },
    {
      badge: isDe ? 'Option B' : 'Option B',
      title: isDe ? 'Hauptdomain' : 'Main domain',
      example: 'yourname-files.com',
      record: 'A',
      host: isDe ? 'Name = „@“ (die Domain selbst)' : 'Name = "@" (the domain itself)',
      note: isDe
        ? 'Ideal für eine eigene Portal-Domain. Die Domain zeigt danach auf dein Portal – nutze nicht die Domain deiner bestehenden Website.'
        : 'Ideal for a dedicated portal domain. The domain then points to your portal — don\'t use the domain your current website runs on.',
    },
  ];

  const steps = isDe
    ? [
        'Wähle zwei unterschiedliche Adressen – eine für dein Kundenportal, eine für dein Admin-Dashboard. Jede darf Subdomain oder Hauptdomain sein, in jeder Kombination.',
        'Trage beide Adressen in deiner Bewerbung ein. Nach der Freigabe senden wir dir deine persönlichen DNS-Einträge per E-Mail.',
        'Lege die Einträge bei deinem Domainanbieter an (Cloudflare, IONOS, STRATO, GoDaddy, Hetzner …). Lösche vorher alte A-, AAAA- oder CNAME-Einträge mit demselben Namen.',
        'Warte auf die DNS-Übernahme (meist Minuten, selten bis zu 24 Stunden). HTTPS/SSL wird danach automatisch eingerichtet – dein Portal ist live.',
      ]
    : [
        'Choose two different addresses — one for your Customer Portal, one for your Admin Dashboard. Each can be a subdomain or a main domain, in any combination.',
        'Enter both addresses in your application. After approval we email you your personal DNS records.',
        'Add the records at your domain registrar (Cloudflare, GoDaddy, IONOS, Namecheap, Hetzner …). First delete any old A, AAAA or CNAME records with the same name.',
        'Wait for DNS to propagate (usually minutes, rarely up to 24 hours). HTTPS/SSL is then set up automatically — your portal is live.',
      ];

  return (
    <section
      id="domains"
      className="max-w-[1400px] mx-auto px-4 lg:px-8 mb-10 scroll-mt-28"
    >
      <div className="bg-white dark:bg-[#0a0a0a] border border-black/10 dark:border-white/10 rounded-2xl shadow-sm p-6 lg:p-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold flex items-center gap-3 text-black dark:text-white">
              <Globe className="w-7 h-7 text-[#e8192c] dark:text-[#ff2d3f]" />
              {isDe ? 'Schritt 0: Deine Domains verbinden' : 'Step 0: Connect Your Domains'}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-3xl">
              {isDe
                ? 'Dein Portal läuft unter zwei eigenen Adressen: dem Kundenportal und dem Admin-Dashboard. Beide können eine Subdomain oder eine Hauptdomain sein – einzige Regel: Sie müssen sich unterscheiden.'
                : 'Your portal runs on two addresses of your own: the Customer Portal and the Admin Dashboard. Each can be a subdomain or a main domain — the only rule is that the two are different.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 self-start lg:self-auto rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-3 py-1.5 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            {isDe ? 'HTTPS / SSL automatisch' : 'Automatic HTTPS / SSL'}
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {options.map((o) => (
            <div
              key={o.badge}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-gray-50 dark:bg-white/[0.03] p-5"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#e8192c] dark:text-[#ff2d3f]">
                  {o.badge}
                </span>
                <span className="font-mono text-xs font-semibold rounded-md bg-black text-white dark:bg-white dark:text-black px-2 py-1">
                  {isDe ? 'DNS-Typ' : 'DNS type'}: {o.record}
                </span>
              </div>
              <h3 className="text-lg font-bold text-black dark:text-white">{o.title}</h3>
              <p className="font-mono text-sm text-gray-700 dark:text-gray-300 mt-1 break-all">{o.example}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">{o.host}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{o.note}</p>
            </div>
          ))}
        </div>

        <ol className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
          {steps.map((text, idx) => (
            <li
              key={text}
              className="rounded-xl border border-black/5 dark:border-white/10 p-4 flex gap-3"
            >
              <span className="w-7 h-7 shrink-0 rounded-full bg-[#e8192c]/10 dark:bg-[#ff2d3f]/10 text-[#e8192c] dark:text-[#ff2d3f] text-sm font-bold flex items-center justify-center">
                {idx + 1}
              </span>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="flex gap-3 rounded-xl bg-amber-500/10 border border-amber-500/20 p-4">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {isDe
                ? 'Nur ein Eintrag pro Name: Ein CNAME darf nicht neben einem A-Record mit demselben Namen stehen. Bei Cloudflare den Proxy (orange Wolke) für diese Einträge ausschalten („DNS only“).'
                : 'One record per name: a CNAME can\'t sit next to an A record with the same name. On Cloudflare, turn the proxy (orange cloud) off for these records ("DNS only").'}
            </p>
          </div>
          <div className="flex gap-3 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-black/5 dark:border-white/10 p-4">
            <Mail className="w-5 h-5 shrink-0 text-[#e8192c] dark:text-[#ff2d3f]" />
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {isDe
                ? 'Hängst du fest? Schick uns einen Screenshot deiner DNS-Einstellungen per WhatsApp oder E-Mail – wir prüfen ihn persönlich.'
                : 'Stuck? Send us a screenshot of your DNS settings via WhatsApp or email — we check it personally.'}
            </p>
          </div>
        </div>

        <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          {isDe
            ? 'Sobald deine Domains live sind, richtest du dein Portal mit den folgenden Schritten im Admin-Dashboard ein.'
            : 'Once your domains are live, set up your portal in the Admin Dashboard with the steps below.'}
        </p>
      </div>
    </section>
  );
}
