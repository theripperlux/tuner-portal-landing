import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';

export const runtime = 'nodejs';

const LOCALE_COPY: Record<
  string,
  { badge: string; sub: string; pill1: string; pill2: string; pill3: string; footer: string }
> = {
  en: {
    badge: 'CONFIDENTIALITY BY DESIGN',
    sub: 'White Label Portals. API Automation. Your Own Brand.',
    pill1: 'White Label Portals',
    pill2: 'API Automation',
    pill3: 'Confidentiality by Design',
    footer: 'YOUR BRAND · YOUR CUSTOMERS · YOUR AUTOMATION · YOUR PRIVACY',
  },
  de: {
    badge: 'VERTRAULICHKEIT ALS STANDARD',
    sub: 'White-Label-Portale. API-Automatisierung. Deine eigene Marke.',
    pill1: 'White-Label-Portale',
    pill2: 'API-Automatisierung',
    pill3: 'Vertraulichkeit',
    footer: 'DEINE MARKE · DEINE KUNDEN · DEINE AUTOMATISIERUNG · DEINE PRIVATSPHAERE',
  },
  fr: {
    badge: 'CONFIDENTIALITE PAR CONCEPTION',
    sub: 'Portails Marque Blanche. Automatisation API. Votre Marque.',
    pill1: 'Portails Marque Blanche',
    pill2: 'Automatisation API',
    pill3: 'Confidentialite',
    footer: 'VOTRE MARQUE · VOS CLIENTS · VOTRE AUTOMATISATION · VOTRE CONFIDENTIALITE',
  },
  es: {
    badge: 'CONFIDENCIALIDAD POR DISENO',
    sub: 'Portales Marca Blanca. Automatizacion API. Tu Propia Marca.',
    pill1: 'Portales Marca Blanca',
    pill2: 'Automatizacion API',
    pill3: 'Confidencialidad',
    footer: 'TU MARCA · TUS CLIENTES · TU AUTOMATIZACION · TU PRIVACIDAD',
  },
  it: {
    badge: 'RISERVATEZZA PER PROGETTO',
    sub: 'Portali White Label. Automazione API. Il Tuo Brand.',
    pill1: 'Portali White Label',
    pill2: 'Automazione API',
    pill3: 'Riservatezza',
    footer: 'IL TUO BRAND · I TUOI CLIENTI · LA TUA AUTOMAZIONE · LA TUA PRIVACY',
  },
  nl: {
    badge: 'VERTROUWELIJKHEID ALS STANDAARD',
    sub: 'White Label Portalen. API-Automatisering. Jouw Eigen Merk.',
    pill1: 'White Label Portalen',
    pill2: 'API-Automatisering',
    pill3: 'Vertrouwelijkheid',
    footer: 'JOUW MERK · JOUW KLANTEN · JOUW AUTOMATISERING · JOUW PRIVACY',
  },
  pt: {
    badge: 'CONFIDENCIALIDADE POR DESIGN',
    sub: 'Portais White Label. Automacao API. A Sua Propria Marca.',
    pill1: 'Portais White Label',
    pill2: 'Automacao API',
    pill3: 'Confidencialidade',
    footer: 'A SUA MARCA · OS SEUS CLIENTES · A SUA AUTOMACAO · A SUA PRIVACIDADE',
  },
  no: {
    badge: 'KONFIDENSIALITET SOM STANDARD',
    sub: 'White Label-portaler. API-automatisering. Din Egen Merkevare.',
    pill1: 'White Label-portaler',
    pill2: 'API-automatisering',
    pill3: 'Konfidensialitet',
    footer: 'DIN MERKEVARE · DINE KUNDER · DIN AUTOMATISERING · DITT PERSONVERN',
  },
  sv: {
    badge: 'KONFIDENTIALITET SOM STANDARD',
    sub: 'White Label-portaler. API-automatisering. Ditt Eget Varumarke.',
    pill1: 'White Label-portaler',
    pill2: 'API-automatisering',
    pill3: 'Konfidentialitet',
    footer: 'DITT VARUMARKE · DINA KUNDER · DIN AUTOMATISERING · DIN INTEGRITET',
  },
};

/**
 * PHASE 19 — Dedicated 1200x630 Open Graph Image for /powered-by-tunerportal.
 * Strictly TunerPortal-branded technology visual with zero confidential customer data,
 * zero customer screenshots, and zero unapproved logos.
 */
export async function GET(req: NextRequest) {
  const rawLocale = (req.nextUrl.searchParams.get('locale') || 'en').toLowerCase().slice(0, 2);
  const copy = LOCALE_COPY[rawLocale] || LOCALE_COPY.en;

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#07070b',
          backgroundImage:
            'radial-gradient(circle at 82% 20%, rgba(220,38,38,0.22), transparent 48%), radial-gradient(circle at 12% 85%, rgba(16,185,129,0.12), transparent 45%)',
          padding: '64px 72px',
          fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
          color: '#ffffff',
        }}
      >
        {/* Left Editorial Column */}
        <div style={{ display: 'flex', flexDirection: 'column', width: '670px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.38)',
              borderRadius: '999px',
              padding: '8px 18px',
              alignSelf: 'flex-start',
              marginBottom: '26px',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '999px',
                backgroundColor: '#10b981',
              }}
            />
            <span
              style={{
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '2px',
                color: '#6ee7b7',
              }}
            >
              {copy.badge}
            </span>
          </div>

          <div
            style={{
              fontSize: '60px',
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: '-1.8px',
              color: '#ffffff',
              marginBottom: '22px',
            }}
          >
            Powered by TunerPortal
          </div>

          <div
            style={{
              fontSize: '26px',
              fontWeight: 500,
              lineHeight: 1.38,
              color: '#d4d4d8',
              marginBottom: '36px',
            }}
          >
            {copy.sub}
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[copy.pill1, copy.pill2, copy.pill3].map((pill) => (
              <div
                key={pill}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '12px',
                  padding: '10px 18px',
                  fontSize: '17px',
                  fontWeight: 600,
                  color: '#f4f4f5',
                }}
              >
                {pill}
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '44px',
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '1.5px',
              color: '#f87171',
            }}
          >
            TUNERPORTAL.COM
          </div>
        </div>

        {/* Right Generic Architecture Panel (Zero Customer Data) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '360px',
            backgroundColor: '#111219',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: '24px',
            padding: '28px',
            gap: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              paddingBottom: '14px',
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '1.5px', color: '#a1a1aa' }}>
              PLATFORM ARCHITECTURE
            </span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#34d399' }}>PRIVACY-FIRST</span>
          </div>

          {[
            { title: 'White Label Portal', desc: 'Your Domain · Your Brand', accent: '#10b981' },
            { title: 'API Automation', desc: 'Existing Platform Integration', accent: '#38bdf8' },
            { title: 'WinOLS LUA Workflow', desc: 'Automated File Delivery', accent: '#f87171' },
          ].map((row) => (
            <div
              key={row.title}
              style={{
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#181924',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '14px',
                padding: '16px 18px',
                gap: '4px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '999px',
                    backgroundColor: row.accent,
                  }}
                />
                <span style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff' }}>{row.title}</span>
              </div>
              <span style={{ fontSize: '14px', color: '#a1a1aa', paddingLeft: '20px' }}>{row.desc}</span>
            </div>
          ))}

          <div
            style={{
              backgroundColor: 'rgba(220, 38, 38, 0.14)',
              border: '1px solid rgba(220, 38, 38, 0.35)',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '13px',
              fontWeight: 700,
              color: '#fca5a5',
              textAlign: 'center',
            }}
          >
            {copy.footer}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      },
    }
  );
}
