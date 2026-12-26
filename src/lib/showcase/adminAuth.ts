import 'server-only';

import crypto from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_SESSION_COOKIE = 'tp_showcase_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

function getAdminSecret(): string | null {
  const configured =
    process.env.SHOWCASE_ADMIN_TOKEN?.trim() ||
    process.env.INTERNAL_PROXY_SECRET?.trim() ||
    '';
  if (configured.length >= 16) return configured;
  return null;
}

export function isAdminAuthConfigured(): boolean {
  return getAdminSecret() !== null;
}

export function verifyAdminPassphrase(provided: string): boolean {
  const expected = getAdminSecret();
  if (!expected || !provided) return false;

  const a = crypto.createHash('sha256').update(provided.trim()).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function createAdminSessionCookieValue(): { value: string; maxAge: number } | null {
  const secret = getAdminSecret();
  if (!secret) return null;

  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `${exp}.${nonce}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');

  return {
    value: `${payload}.${sig}`,
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function verifyAdminSessionCookieValue(rawValue: string | undefined | null): boolean {
  const secret = getAdminSecret();
  if (!secret || !rawValue) return false;

  const parts = rawValue.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  if (!/^[a-f0-9]{32}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(sig)) return false;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${expStr}.${nonce}`)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expectedSig, 'hex'));
  } catch {
    return false;
  }
}

export async function isAuthorizedShowcaseAdmin(): Promise<boolean> {
  const store = await cookies();
  const raw = store.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionCookieValue(raw);
}
