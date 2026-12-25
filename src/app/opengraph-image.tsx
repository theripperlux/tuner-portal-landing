import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'TunerPortal – White Label ECU File Service Software';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#09090b',
          color: '#fafafa',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '14px',
                height: '14px',
                borderRadius: '999px',
                background: '#dc2626',
              }}
            />
            <span style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.03em' }}>
              TunerPortal
            </span>
          </div>
          <span
            style={{
              fontSize: '18px',
              color: '#a1a1aa',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: '999px',
              padding: '8px 20px',
            }}
          >
            tunerportal.com
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <span
            style={{
              fontSize: '18px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#f87171',
              fontWeight: 700,
            }}
          >
            WHITE LABEL ECU FILE SERVICE SOFTWARE
          </span>
          <div
            style={{
              fontSize: '60px',
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              maxWidth: '960px',
            }}
          >
            Create Your Own Tuning File Service Portal
          </div>
          <div style={{ fontSize: '26px', color: '#d4d4d8', maxWidth: '920px', lineHeight: 1.35 }}>
            Your domain. Your brand. Your prices. Your customers.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            fontSize: '20px',
            color: '#a1a1aa',
            borderTop: '1px solid rgba(255,255,255,0.12)',
            paddingTop: '24px',
          }}
        >
          <span>Free Setup (€0)</span>
          <span>•</span>
          <span>WinOLS LUA</span>
          <span>•</span>
          <span>EVC Reseller</span>
          <span>•</span>
          <span>Stripe / PayPal / Mollie</span>
          <span>•</span>
          <span>12 Languages</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
