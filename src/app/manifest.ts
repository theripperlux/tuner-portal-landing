import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TunerPortal – White Label ECU File Service Software',
    short_name: 'TunerPortal',
    description:
      'Create your own white-label ECU file service portal under your own domain. WinOLS LUA automation, EVC reseller integration, Stripe/PayPal/Mollie billing.',
    start_url: '/en',
    display: 'standalone',
    background_color: '#09090b',
    theme_color: '#dc2626',
    icons: [
      {
        src: '/logo_small.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/logo.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
