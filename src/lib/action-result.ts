/**
 * Server actions return failures as data instead of throwing: in production
 * Next.js replaces the message of any error thrown across the server-action
 * boundary with a generic digest, so the visitor would never see the real one.
 */
export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail<T>(error: string): ActionResult<T> {
  return { ok: false, error };
}

/**
 * Failures the website words itself; the form translates these under
 * `Form.errors`. Any other error string is the backend's own message and is
 * shown as-is.
 */
const ACTION_ERROR_CODES = ["invalid", "unreachable", "rateLimited", "generic"] as const;
export type ActionErrorCode = (typeof ACTION_ERROR_CODES)[number];

export function isActionErrorCode(value: string): value is ActionErrorCode {
  return (ACTION_ERROR_CODES as readonly string[]).includes(value);
}
