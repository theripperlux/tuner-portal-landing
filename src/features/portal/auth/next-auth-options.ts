import "server-only";

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import {
  PORTAL_COOKIE_NAMES,
  PORTAL_PATHS,
  PORTAL_USER_TYPE,
  REFRESH_CACHE_TTL_MS,
  REFRESH_THRESHOLD_MS,
  SESSION_MAX_AGE_S,
} from "./constants";
import { BACKEND_URL, clientIdentityHeaders, incomingRequestOrigin } from "./request-context";
import { decodeTokenPayload, ensureOriginUrl } from "./token";

// API-only tenants have no domain: the backend finds the account (and its
// tenant) by email among API accounts via its dedicated `/auth/portal/*`.
const LOGIN_ENDPOINT = `${BACKEND_URL}/auth/portal/login`;
const REFRESH_ENDPOINT = `${BACKEND_URL}/auth/portal/refresh`;
const LOGOUT_ENDPOINT = `${BACKEND_URL}/auth/portal/logout`;

interface RefreshResult {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

// The backend rotates refresh tokens (each works once). This per-process
// cache, keyed by the OLD refresh token, dedupes concurrent refreshes (jwt
// callback + the apiFetch 401 retry) so a rotated token is never replayed.
const refreshCache = new Map<string, { result: RefreshResult; cachedAt: number }>();
const activeRefreshMap = new Map<string, Promise<RefreshResult | null>>();

function cleanRefreshCache() {
  const now = Date.now();
  for (const [key, value] of refreshCache) {
    if (now - value.cachedAt > REFRESH_CACHE_TTL_MS) refreshCache.delete(key);
  }
}

export function getCachedRefresh(oldRefreshToken: string): RefreshResult | null {
  const cached = refreshCache.get(oldRefreshToken);
  if (!cached) return null;
  if (Date.now() - cached.cachedAt > REFRESH_CACHE_TTL_MS) {
    refreshCache.delete(oldRefreshToken);
    return null;
  }
  return cached.result;
}

function primeRefreshCache(oldRefreshToken: string, result: RefreshResult): void {
  refreshCache.set(oldRefreshToken, { result, cachedAt: Date.now() });
  cleanRefreshCache();
}

/** Follows the cache chain from `rt` to the newest known token pair. */
function resolveLatest(rt: string): { latestRT: string; chainTerminus: RefreshResult | null } {
  let current = rt;
  let terminus: RefreshResult | null = null;
  const visited = new Set<string>();
  while (current && !visited.has(current)) {
    visited.add(current);
    const cached = getCachedRefresh(current);
    if (!cached) break;
    terminus = cached;
    if (cached.refreshToken === current) break;
    current = cached.refreshToken;
  }
  return { latestRT: current, chainTerminus: terminus };
}

export async function refreshBackendToken(
  originalRefreshToken: string,
  origin: string,
): Promise<RefreshResult | null> {
  const { latestRT, chainTerminus } = resolveLatest(originalRefreshToken);
  if (chainTerminus && Date.now() < chainTerminus.expiresAt - REFRESH_THRESHOLD_MS) {
    if (originalRefreshToken !== latestRT) primeRefreshCache(originalRefreshToken, chainTerminus);
    return chainTerminus;
  }

  const rtToUse = latestRT || originalRefreshToken;
  const inflight = activeRefreshMap.get(rtToUse);
  if (inflight) return inflight;

  const promise = (async (): Promise<RefreshResult | null> => {
    try {
      const res = await fetch(REFRESH_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-origin": ensureOriginUrl(origin),
          ...(await clientIdentityHeaders()),
        },
        body: JSON.stringify({ refreshToken: rtToUse }),
        cache: "no-store",
      });
      if (!res.ok) return null;

      const json: unknown = await res.json();
      const data = unwrapData(json);
      const access = data.accessToken;
      const refresh = data.refreshToken;
      if (typeof access !== "string" || !access) return null;

      const payload = decodeTokenPayload(access);
      if (!payload) return null;
      const exp = typeof payload.exp === "number" ? payload.exp : 0;
      const result: RefreshResult = {
        accessToken: access,
        refreshToken: typeof refresh === "string" ? refresh : rtToUse,
        expiresAt: exp * 1000,
      };
      primeRefreshCache(rtToUse, result);
      if (originalRefreshToken !== rtToUse) primeRefreshCache(originalRefreshToken, result);
      return result;
    } catch {
      return null;
    } finally {
      activeRefreshMap.delete(rtToUse);
    }
  })();

  activeRefreshMap.set(rtToUse, promise);
  return promise;
}

/**
 * Revokes the backend session on sign-out with the newest refresh token this
 * process knows (the cookie can lag one rotation behind). Best effort.
 */
async function revokeBackendSession(refreshToken: string | undefined, origin: string | undefined) {
  if (!refreshToken) return;
  const { latestRT } = resolveLatest(refreshToken);
  try {
    await fetch(LOGOUT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-origin": ensureOriginUrl(origin || "http://localhost"),
        ...(await clientIdentityHeaders()),
      },
      body: JSON.stringify({ refreshToken: latestRT || refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // The token still expires on its own.
  }
}

function unwrapData(json: unknown): Record<string, unknown> {
  if (typeof json !== "object" || json === null) return {};
  const record = json as Record<string, unknown>;
  const data = record.data;
  if (typeof data === "object" && data !== null) return data as Record<string, unknown>;
  return record;
}

function messageOf(json: unknown): string | null {
  const body = unwrapData(json);
  const message = body.message ?? (typeof json === "object" && json !== null ? (json as { message?: unknown }).message : undefined);
  if (typeof message === "string" && message) return message;
  if (Array.isArray(message)) return message.filter((m) => typeof m === "string").join(", ");
  return null;
}

const secureCookies = process.env.NODE_ENV === "production";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { type: "email" },
        password: { type: "password" },
      },
      async authorize(credentials) {
        if (!credentials || !credentials.email || !credentials.password) return null;

        // The origin the request actually arrived on, never one the browser
        // posted. The backend checks it against `PORTAL_ORIGIN`.
        const origin = (await incomingRequestOrigin()) ?? "http://localhost";

        let res: Response;
        try {
          res = await fetch(LOGIN_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-forwarded-origin": origin,
              ...(await clientIdentityHeaders()),
            },
            body: JSON.stringify({ email: credentials.email, password: credentials.password }),
            cache: "no-store",
            signal: AbortSignal.timeout(10_000),
          });
        } catch {
          // NextAuth passes a thrown message through as `result.error`.
          throw new Error("unreachable");
        }

        const json: unknown = await res.json().catch(() => ({}));
        if (res.status === 429) throw new Error("rateLimited");
        // Wrong email/password: the form shows its own translated text.
        if (res.status === 401) throw new Error("CredentialsSignin");
        if (!res.ok) throw new Error(messageOf(json) ?? "CredentialsSignin");

        const data = unwrapData(json);
        const accessToken = data.accessToken;
        const refreshToken = data.refreshToken;
        if (typeof accessToken !== "string" || !accessToken) return null;

        const payload = decodeTokenPayload(accessToken);
        // Only a tenant-admin token of an API account belongs here.
        if (!payload || payload.type !== PORTAL_USER_TYPE || typeof payload.tenantId !== "string" || !payload.tenantId) {
          return null;
        }
        const exp = typeof payload.exp === "number" ? payload.exp : 0;
        const firstName = typeof data.firstName === "string" ? data.firstName : "";
        const lastName = typeof data.lastName === "string" ? data.lastName : "";
        const email = typeof payload.email === "string" ? payload.email : "";

        return {
          id: typeof payload.sub === "string" ? payload.sub : "",
          email,
          name: firstName ? `${firstName} ${lastName}`.trim() : email,
          accessToken,
          refreshToken: typeof refreshToken === "string" ? refreshToken : "",
          accessTokenExpires: exp * 1000,
          tenantId: payload.tenantId,
          companyName: typeof data.companyName === "string" ? data.companyName : "",
          type: PORTAL_USER_TYPE,
          origin,
        };
      },
    }),
  ],

  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_S },

  pages: { signIn: PORTAL_PATHS.login, error: PORTAL_PATHS.login },

  callbacks: {
    async redirect({ url, baseUrl }) {
      // Same-origin only; `//host` would leave the site.
      if (url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\")) return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === baseUrl) return url;
      } catch {
        // not a URL
      }
      return baseUrl;
    },

    async jwt({ token, user, trigger }) {
      if (user) {
        return {
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: user.accessTokenExpires,
          tenantId: user.tenantId,
          backendUserId: user.id,
          companyName: user.companyName,
          type: user.type,
          origin: user.origin,
          name: user.name,
          email: user.email,
        };
      }

      // A refresh elsewhere in this process may already hold a fresher pair.
      if (token.refreshToken) {
        const cached = getCachedRefresh(token.refreshToken);
        if (cached && Date.now() < cached.expiresAt - REFRESH_THRESHOLD_MS) {
          return {
            ...token,
            accessToken: cached.accessToken,
            refreshToken: cached.refreshToken,
            accessTokenExpires: cached.expiresAt,
            error: undefined,
          };
        }
      }

      if (
        token.accessTokenExpires &&
        Date.now() < token.accessTokenExpires - REFRESH_THRESHOLD_MS &&
        trigger !== "update"
      ) {
        return token;
      }

      if (token.refreshToken) {
        const refreshed = await refreshBackendToken(token.refreshToken, token.origin || "http://localhost");
        if (refreshed) {
          return {
            ...token,
            accessToken: refreshed.accessToken,
            refreshToken: refreshed.refreshToken,
            accessTokenExpires: refreshed.expiresAt,
            error: undefined,
          };
        }
      }

      // Never throw here (it corrupts the cookie): flag it, the client signs out.
      return { ...token, accessToken: undefined, accessTokenExpires: 0, error: "RefreshTokenExpired" };
    },

    async session({ session, token }) {
      session.accessToken = token.accessToken;
      if (token.tenantId) session.tenantId = token.tenantId;
      if (token.backendUserId) session.user.id = token.backendUserId;
      if (token.companyName) session.companyName = token.companyName;
      if (token.type) session.type = token.type;
      if (token.error) session.error = token.error;
      return session;
    },
  },

  events: {
    async signOut({ token }) {
      await revokeBackendSession(token.refreshToken, token.origin);
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
  useSecureCookies: secureCookies,

  cookies: {
    sessionToken: {
      name: PORTAL_COOKIE_NAMES.sessionToken,
      options: { httpOnly: true, sameSite: "lax", path: "/", secure: secureCookies },
    },
    callbackUrl: {
      name: PORTAL_COOKIE_NAMES.callbackUrl,
      options: { sameSite: "lax", path: "/", secure: secureCookies },
    },
    csrfToken: {
      name: PORTAL_COOKIE_NAMES.csrfToken,
      options: { httpOnly: true, sameSite: "lax", path: "/", secure: secureCookies },
    },
  },
};
