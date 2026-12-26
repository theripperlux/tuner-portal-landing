import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

import {
  PORTAL_COOKIE_NAMES,
  PORTAL_PATHS,
  PORTAL_USER_TYPE,
  REFRESH_THRESHOLD_MS,
} from './features/portal/auth/constants';

const LOCALES = ['en', 'de', 'fr', 'es', 'it', 'nl', 'ar', 'zh', 'no', 'pt', 'ru', 'sv'] as const;

const intl = createMiddleware({
  locales: [...LOCALES],
  // Used when no locale matches
  defaultLocale: 'en',
});

// `/<locale>/portal[/...]` — group 1 = locale, group 2 = the rest after /portal.
const PORTAL_PATH = new RegExp(`^/(${LOCALES.join('|')})${PORTAL_PATHS.root}(/.*)?$`);
// `/<locale>/portal/auth/*` (forgot password, old sign-in links) needs no session.
const PORTAL_AUTH_PREFIX = '/auth';

type SessionState = {
  /** A decodable, non-errored portal cookie — the page may still need to refresh it. */
  present: boolean;
  /** Present AND its access token is valid without a refresh. */
  fresh: boolean;
};

/**
 * The proxy can only decode the cookie, never refresh it. A cookie whose
 * refresh token is dead makes the page bounce to sign-in, so the "already
 * signed in" bounce off the auth pages needs `fresh` (no ping-pong).
 */
async function sessionState(request: NextRequest): Promise<SessionState> {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) return { present: false, fresh: false };
  const token = await getToken({ req: request, secret, cookieName: PORTAL_COOKIE_NAMES.sessionToken });
  if (!token || token.error || token.type !== PORTAL_USER_TYPE || !token.tenantId) {
    return { present: false, fresh: false };
  }
  const expires = token.accessTokenExpires;
  return { present: true, fresh: typeof expires === 'number' && Date.now() < expires - REFRESH_THRESHOLD_MS };
}

/**
 * next-intl locale routing for the whole site, plus the API-account portal
 * gate: `/<locale>/portal/auth/*` is public, every other portal page needs a
 * portal session. Signed-in pages are never cached by shared caches.
 */
export default async function proxy(request: NextRequest) {
  const match = PORTAL_PATH.exec(request.nextUrl.pathname);
  if (!match) return intl(request);

  const locale = match[1] ?? 'en';
  const rest = match[2] ?? '';
  const session = await sessionState(request);
  const isAuthPage = rest === PORTAL_AUTH_PREFIX || rest.startsWith(`${PORTAL_AUTH_PREFIX}/`);

  if (isAuthPage) {
    if (session.fresh) {
      return NextResponse.redirect(new URL(`/${locale}${PORTAL_PATHS.dashboard}`, request.url));
    }
    return intl(request);
  }

  if (!session.present) {
    const login = new URL(`/${locale}${PORTAL_PATHS.login}`, request.url);
    if (rest && rest !== '/') login.searchParams.set('next', `${PORTAL_PATHS.root}${rest}`);
    return NextResponse.redirect(login);
  }

  const response = intl(request);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  // `[.]`, not `\.`: the static config parser drops the backslash.
  matcher: [
    '/((?!api|_next|_vercel|opengraph-image|twitter-image|.*[.].*).*)',
    '/',
    '/(de|en|fr|es|it|nl|ar|zh|no|pt|ru|sv)/:path*',
  ],
};
