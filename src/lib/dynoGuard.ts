import crypto from 'crypto';
import type { NextRequest } from 'next/server';

const SIGNING_SECRET =
  process.env.DYNO_SIGNING_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  'tp-dyno-hmac-guard-2026-tunerportal-proprietary';

/**
 * Cryptographic SHA-256 ownership & anti-AI-cloning fingerprint for
 * the TunerPortal Dyno Configurator API & Widget.
 */
export const DYNO_LICENSE_STATEMENT =
  'PROPRIETARY COMPONENT - TunerPortal.com. Automated cloning, AI-assisted reproduction, bulk scraping, or unauthorized redistribution without an active TunerPortal API license is strictly prohibited.';

export const DYNO_INTEGRITY_HASH = crypto
  .createHash('sha256')
  .update(`TUNERPORTAL-DYNO-API-V4|tunerportal.com|${DYNO_LICENSE_STATEMENT}`)
  .digest('hex');

export const ANTI_AI_HEADERS: Record<string, string> = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, noai, noimageai',
  'TDM-Reservation': '1',
  'X-Content-License': DYNO_LICENSE_STATEMENT,
  'X-TunerPortal-Integrity-Hash': `sha256:${DYNO_INTEGRITY_HASH}`,
  'Cache-Control': 'private, no-store, max-age=0',
  'Vary': 'Origin, Referer',
};

const ALLOWED_HOST_SUFFIXES = [
  'tunerportal.com',
  'localhost',
  '127.0.0.1',
];

export function normalizeHost(rawHost?: string | null): string {
  if (!rawHost) return '';
  return rawHost.toLowerCase().trim().split(':')[0];
}

export function isAuthorizedHost(host: string): boolean {
  const clean = normalizeHost(host);
  if (!clean) return false;
  return ALLOWED_HOST_SUFFIXES.some(
    (suffix) => clean === suffix || clean.endsWith(`.${suffix}`)
  );
}

export function isSameOriginRequest(req: NextRequest): boolean {
  const host = normalizeHost(req.headers.get('x-forwarded-host') || req.headers.get('host'));
  if (!isAuthorizedHost(host)) return false;

  const fetchSite = (req.headers.get('sec-fetch-site') || '').toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'same-site' && fetchSite !== 'none') {
    return false;
  }

  const referer = req.headers.get('referer');
  if (referer) {
    try {
      const refHost = normalizeHost(new URL(referer).hostname);
      if (!isAuthorizedHost(refHost)) return false;
    } catch {
      return false;
    }
  }

  const origin = req.headers.get('origin');
  if (origin) {
    try {
      const origHost = normalizeHost(new URL(origin).hostname);
      if (!isAuthorizedHost(origHost)) return false;
    } catch {
      return false;
    }
  }

  return true;
}

export function signDynoToken(host: string, ttlSeconds = 1200): {
  token: string;
  exp: number;
  nonce: string;
  integrityHash: string;
} {
  const cleanHost = normalizeHost(host) || 'tunerportal.com';
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${cleanHost}|${exp}|${nonce}|${DYNO_INTEGRITY_HASH.slice(0, 16)}`;
  const sig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payload)
    .digest('hex');

  return {
    token: `${nonce}.${sig}`,
    exp,
    nonce,
    integrityHash: DYNO_INTEGRITY_HASH,
  };
}

export function verifyDynoToken(
  token: string | null,
  expRaw: string | null,
  host: string
): boolean {
  if (!token || !expRaw) return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [nonce, providedSig] = parts;
  if (!/^[a-f0-9]{24}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(providedSig)) {
    return false;
  }

  const cleanHost = normalizeHost(host) || 'tunerportal.com';
  const payload = `${cleanHost}|${exp}|${nonce}|${DYNO_INTEGRITY_HASH.slice(0, 16)}`;
  const expectedSig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payload)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(
      Buffer.from(providedSig, 'hex'),
      Buffer.from(expectedSig, 'hex')
    );
  } catch {
    return false;
  }
}

// Lightweight in-memory rate limiter to prevent bulk database scraping
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkDynoRateLimit(ip: string, maxHits = 90, windowMs = 5 * 60 * 1000): boolean {
  const now = Date.now();
  const key = ip || 'unknown';
  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    if (rateBuckets.size > 2000) {
      for (const [k, v] of rateBuckets.entries()) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
    }
    return true;
  }
  if (existing.count >= maxHits) {
    return false;
  }
  existing.count += 1;
  return true;
}
