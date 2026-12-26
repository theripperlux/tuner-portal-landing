import crypto from 'crypto';
import type { NextRequest } from 'next/server';

/**
 * Dedicated secret for the dyno tokens. In production it must be set — a
 * secret shared with NextAuth or written in the code would let anyone who
 * learns it mint tokens. Development falls back to a throwaway value.
 */
function signingSecret(): string {
  const secret = process.env.DYNO_SIGNING_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('DYNO_SIGNING_SECRET is not set');
  }
  return 'dev-only-dyno-signing-secret';
}

/** Dyno data is per-visitor and not for search engines or caches. */
export const DYNO_HEADERS: Record<string, string> = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'private, no-store, max-age=0',
  'Vary': 'Origin, Referer',
};

const ALLOWED_HOST_SUFFIXES = [
  'tunerportal.com',
  'localhost',
  '127.0.0.1',
];

/**
 * The visitor's IP for rate limiting: nginx's `x-real-ip` (the TCP peer),
 * else the LAST `X-Forwarded-For` hop — earlier entries can be sent by the
 * browser itself, so they must never decide a limit.
 */
export function clientIp(req: { headers: Headers }): string {
  const realIp = req.headers.get('x-real-ip');
  if (realIp && realIp.trim()) return realIp.trim();
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const hops = forwarded.split(',');
    const last = (hops[hops.length - 1] ?? '').trim();
    if (last) return last;
  }
  return 'local';
}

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

export function signDynoToken(host: string, ttlSeconds = 1200): { token: string; exp: number } {
  const cleanHost = normalizeHost(host) || 'tunerportal.com';
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${cleanHost}|${exp}|${nonce}`;
  const sig = crypto
    .createHmac('sha256', signingSecret())
    .update(payload)
    .digest('hex');

  return { token: `${nonce}.${sig}`, exp };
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
  const payload = `${cleanHost}|${exp}|${nonce}`;
  const expectedSig = crypto
    .createHmac('sha256', signingSecret())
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
