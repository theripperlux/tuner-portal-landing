import createMiddleware from 'next-intl/middleware';

const LOCALES = ['en', 'de', 'fr', 'es', 'it', 'nl', 'ar', 'zh', 'no', 'pt', 'ru', 'sv'] as const;

/** next-intl locale routing for the whole site. */
export default createMiddleware({
  locales: [...LOCALES],
  // Used when no locale matches
  defaultLocale: 'en',
});

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  // `[.]`, not `\.`: the static config parser drops the backslash.
  matcher: [
    '/((?!api|_next|_vercel|opengraph-image|twitter-image|.*[.].*).*)',
    '/',
    '/(de|en|fr|es|it|nl|ar|zh|no|pt|ru|sv)/:path*',
  ],
};
