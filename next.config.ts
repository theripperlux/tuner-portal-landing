import createNextIntlPlugin from 'next-intl/plugin';
 
const withNextIntl = createNextIntlPlugin('./src/i18n.ts');
 
import type { NextConfig } from "next";

const L = ':locale(en|de|fr|es|it|nl|ar|zh|no|pt|ru|sv)';

const isDev = process.env.NODE_ENV !== 'production';

/**
 * CSP without nonces so pages stay statically renderable. 'unsafe-inline'
 * scripts are needed for Next's inline runtime, next-themes and JSON-LD; the
 * site renders no user-generated HTML. Third parties: Cloudflare Turnstile,
 * Google Analytics (only after consent), Google Fonts + the dyno data
 * CDN's car images (dyno configurator) and one background texture.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://challenges.cloudflare.com https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://cdn.dyno-chiptuningfiles.com https://cdn-api.dyno-chiptuningfiles.com https://www.transparenttextures.com https://www.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self'",
  "connect-src 'self' https://challenges.cloudflare.com https://www.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  'frame-src https://challenges.cloudflare.com',
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Don't advertise the framework in responses.
  poweredByHeader: false,
  // Portal chat / support attachments go through a server action (limit in
  // src/features/portal/file-services/limits.ts) — under the 4.5 MB cap of
  // serverless hosts.
  experimental: { serverActions: { bodySizeLimit: '4.5mb' } },
  // The old local dashboard, admin and password pages are gone: accounts
  // live on each tenant's own portal (or the API portal) now.
  async redirects() {
    return [
      { source: `/${L}/dashboard/:path*`, destination: '/:locale/login', permanent: true },
      { source: `/${L}/admin/:path*`, destination: '/:locale', permanent: true },
      { source: `/${L}/forgot-password`, destination: '/:locale/login', permanent: true },
      { source: `/${L}/reset-password`, destination: '/:locale/login', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Clickjacking: nothing in this app (login, dashboard, admin)
          // should ever be framed by another origin.
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // Stop browsers from MIME-sniffing responses away from their
          // declared Content-Type.
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
