import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/og/'],
        disallow: [
          '/api/',
          '/api/admin/',
          '/dyno/',
          '/admin/',
          '/*/admin/',
          '/*/login',
          '/*/dev/',
        ],
      },
      {
        userAgent: ['GPTBot', 'CCBot', 'ClaudeBot', 'anthropic-ai', 'Bytespider', 'Google-Extended', 'Applebot-Extended'],
        disallow: ['/dyno/', '/api/dyno/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
