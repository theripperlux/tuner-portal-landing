/** Cookie names of the portal session (all under `/`). */
export const PORTAL_COOKIE_NAMES = {
  sessionToken: "portal-session-token",
  callbackUrl: "portal-callback-url",
  csrfToken: "portal-csrf-token",
} as const;

/** The portal only admits the admin of an API-only tenant. */
export const PORTAL_USER_TYPE = "admin" as const;

/** Refresh the backend access token this long before it expires. */
export const REFRESH_THRESHOLD_MS = 60_000;
export const REFRESH_CACHE_TTL_MS = 5 * 60 * 1000;

export const SESSION_MAX_AGE_S = 7 * 24 * 60 * 60;

/** Portal paths without the locale prefix (next-intl adds it). */
export const PORTAL_PATHS = {
  root: "/portal",
  dashboard: "/portal/dashboard",
  fileServices: "/portal/file-service",
  autoManaged: "/portal/auto-managed",
  apiKeys: "/portal/api-keys",
  billing: "/portal/billing",
  billingProfile: "/portal/billing/profile",
  billingOrders: "/portal/billing/orders",
  billingInvoices: "/portal/billing/invoices",
  billingJournal: "/portal/billing/journal",
  settings: "/portal/settings",
  support: "/portal/support",
  supportNew: "/portal/support/new",
  /** The site-wide sign-in page (form + "find your own portal"). */
  login: "/login",
  forgotPassword: "/portal/auth/forgot-password",
} as const;
