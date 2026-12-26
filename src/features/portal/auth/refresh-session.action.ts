"use server";

import { cookies } from "next/headers";
import { decode, encode } from "next-auth/jwt";

import { PORTAL_COOKIE_NAMES, SESSION_MAX_AGE_S } from "./constants";
import { getCachedRefresh, refreshBackendToken } from "./next-auth-options";

/**
 * Forces a backend token refresh and re-encrypts the session cookie with the
 * new pair. Called by `portalFetch` on a 401 — a server action is the only
 * place the cookie can be rewritten.
 */
export async function refreshSessionAction(): Promise<{ accessToken: string } | null> {
  const jar = await cookies();
  const raw = jar.get(PORTAL_COOKIE_NAMES.sessionToken)?.value;
  const secret = process.env.NEXTAUTH_SECRET;
  if (!raw || !secret) return null;

  const decoded = await decode({ token: raw, secret });
  if (!decoded || typeof decoded.refreshToken !== "string" || !decoded.refreshToken) return null;

  const origin = typeof decoded.origin === "string" ? decoded.origin : "http://localhost";
  const refreshed =
    getCachedRefresh(decoded.refreshToken) ?? (await refreshBackendToken(decoded.refreshToken, origin));
  if (!refreshed) return null;

  const encoded = await encode({
    token: {
      ...decoded,
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken,
      accessTokenExpires: refreshed.expiresAt,
      error: undefined,
    },
    secret,
    maxAge: SESSION_MAX_AGE_S,
  });

  try {
    jar.set(PORTAL_COOKIE_NAMES.sessionToken, encoded, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: SESSION_MAX_AGE_S,
    });
  } catch {
    // Not writable in this context; the in-process cache still has the pair.
  }
  return { accessToken: refreshed.accessToken };
}
