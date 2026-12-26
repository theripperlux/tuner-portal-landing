import 'server-only';

import dns from 'dns/promises';
import net from 'net';
import type { DomainStatus } from './types';
import { isForbiddenAdminOrPrivateUrl } from './validation';

const CHECK_TIMEOUT_MS = 6000;
const MAX_REDIRECTS = 3;
const COOLDOWN_MS = 30_000;

const lastCheckByHost = new Map<string, number>();

export interface DomainCheckResult {
  domainVerified: boolean;
  domainStatus: DomainStatus;
  httpStatus: number | null;
  note: string;
  checkedAt: string;
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 169 && b === 254) return true; // Link-local & cloud metadata (169.254.169.254)
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a >= 224) return true; // Multicast / reserved
  return false;
}

export function isPrivateIpAddress(ip: string): boolean {
  const clean = ip.trim().toLowerCase();
  const ver = net.isIP(clean);
  if (ver === 4) return isPrivateIpv4(clean);
  if (ver === 6) {
    if (clean === '::1' || clean === '::') return true;
    if (clean.startsWith('fc') || clean.startsWith('fd') || clean.startsWith('fe8') || clean.startsWith('fe9') || clean.startsWith('fea') || clean.startsWith('feb')) {
      return true;
    }
    if (clean.startsWith('::ffff:')) {
      return isPrivateIpv4(clean.slice(7));
    }
    return false;
  }
  return true;
}

async function resolveAndValidatePublicHost(hostname: string): Promise<{ ok: boolean; reason?: string }> {
  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records.length) {
      return { ok: false, reason: 'No public DNS records found.' };
    }
    for (const rec of records) {
      if (isPrivateIpAddress(rec.address)) {
        return { ok: false, reason: 'Blocked: hostname resolves to a private or reserved network address.' };
      }
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: 'Public DNS resolution failed.' };
  }
}

function registrableRoot(hostname: string): string {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return parts.join('.');
  // Handle common two-part public suffixes like .com.au / .co.uk
  const tail2 = parts.slice(-2).join('.');
  if (['com.au', 'co.uk', 'org.uk', 'co.nz', 'com.br'].includes(tail2) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return tail2;
}

/**
 * PHASE 24 — Controlled, SSRF-safe public customer domain availability check.
 * - Never accesses administration portals or private/metadata IP ranges.
 * - Revalidates every redirect destination.
 * - Uses timeouts and per-host cooldown rate limits.
 * - Never deletes references on temporary connection errors.
 */
export async function checkPublicCustomerDomain(
  rawUrl: string,
  options?: { bypassCooldown?: boolean }
): Promise<DomainCheckResult> {
  const checkedAt = new Date().toISOString();

  const urlCheck = isForbiddenAdminOrPrivateUrl(rawUrl);
  if (!urlCheck.valid) {
    return {
      domainVerified: false,
      domainStatus: 'INVALID_URL',
      httpStatus: null,
      note: urlCheck.reason || 'Invalid or forbidden URL.',
      checkedAt,
    };
  }

  let currentUrl = new URL(rawUrl.trim());
  const originalRoot = registrableRoot(currentUrl.hostname);

  if (!options?.bypassCooldown) {
    const last = lastCheckByHost.get(currentUrl.hostname.toLowerCase()) || 0;
    if (Date.now() - last < COOLDOWN_MS) {
      return {
        domainVerified: false,
        domainStatus: 'PENDING_REVIEW',
        httpStatus: null,
        note: 'Rate limit active for this domain. Please wait 30 seconds before re-checking.',
        checkedAt,
      };
    }
    lastCheckByHost.set(currentUrl.hostname.toLowerCase(), Date.now());
  }

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const dnsCheck = await resolveAndValidatePublicHost(currentUrl.hostname);
    if (!dnsCheck.ok) {
      return {
        domainVerified: false,
        domainStatus: dnsCheck.reason?.startsWith('Blocked:') ? 'INVALID_URL' : 'TEMPORARILY_UNAVAILABLE',
        httpStatus: null,
        note: dnsCheck.reason || 'DNS check failed.',
        checkedAt,
      };
    }

    try {
      const res = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        credentials: 'omit',
        headers: {
          'User-Agent': 'TunerPortal-Showcase-Verifier/1.0 (+https://tunerportal.com)',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
        },
        signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
      });

      // Handle redirects safely with full destination revalidation
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) {
          return {
            domainVerified: false,
            domainStatus: 'REDIRECT_REVIEW_REQUIRED',
            httpStatus: res.status,
            note: 'Redirect without destination header requires manual review.',
            checkedAt,
          };
        }
        const nextUrl = new URL(loc, currentUrl);
        const nextCheck = isForbiddenAdminOrPrivateUrl(nextUrl.toString());
        if (!nextCheck.valid) {
          return {
            domainVerified: false,
            domainStatus: 'REDIRECT_REVIEW_REQUIRED',
            httpStatus: res.status,
            note: `Blocked redirect destination: ${nextCheck.reason}`,
            checkedAt,
          };
        }
        if (registrableRoot(nextUrl.hostname) !== originalRoot) {
          return {
            domainVerified: false,
            domainStatus: 'REDIRECT_REVIEW_REQUIRED',
            httpStatus: res.status,
            note: `Cross-domain redirect to ${nextUrl.hostname} requires manual review.`,
            checkedAt,
          };
        }
        currentUrl = nextUrl;
        continue;
      }

      if (res.status >= 200 && res.status < 300) {
        return {
          domainVerified: true,
          domainStatus: 'VERIFIED',
          httpStatus: res.status,
          note: `Public HTTPS response verified (HTTP ${res.status}).`,
          checkedAt,
        };
      }

      // 401/403/5xx should not auto-verify and never delete the record
      return {
        domainVerified: false,
        domainStatus: 'TEMPORARILY_UNAVAILABLE',
        httpStatus: res.status,
        note: `Returned HTTP ${res.status}. Requires review or retry later.`,
        checkedAt,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Connection timeout or network error.';
      return {
        domainVerified: false,
        domainStatus: 'TEMPORARILY_UNAVAILABLE',
        httpStatus: null,
        note: `Temporarily unreachable: ${msg}`,
        checkedAt,
      };
    }
  }

  return {
    domainVerified: false,
    domainStatus: 'REDIRECT_REVIEW_REQUIRED',
    httpStatus: null,
    note: 'Exceeded maximum safe redirect hops (3).',
    checkedAt,
  };
}
