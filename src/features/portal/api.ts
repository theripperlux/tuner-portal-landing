import "server-only";

import { refreshSessionAction } from "./auth/refresh-session.action";
import { getRawPortalSession } from "./auth/session";
import { BACKEND_URL, clientIdentityHeaders, incomingRequestOrigin } from "./auth/request-context";

export class PortalApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

type Options = Omit<RequestInit, "headers"> & { headers?: Record<string, string> };

function messageFrom(body: unknown, fallback: string): string {
  if (typeof body === "object" && body !== null && "message" in body) {
    const message = (body as { message: unknown }).message;
    if (Array.isArray(message)) return message.filter((m) => typeof m === "string").join(", ");
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}

async function send(path: string, options: Options, token: string | null): Promise<Response> {
  const isFormData = options.body instanceof FormData;
  try {
    return await fetch(`${BACKEND_URL}${path}`, {
      ...options,
      cache: options.cache ?? "no-store",
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        // The backend resolves the tenant from the token only for requests
        // from its PORTAL_ORIGIN, so this must be the site's own origin.
        "x-forwarded-origin": (await incomingRequestOrigin()) ?? "http://localhost",
        ...(await clientIdentityHeaders()),
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new PortalApiError("unreachable", 503);
  }
}

/**
 * Authenticated backend call returning the raw response (for streamed
 * downloads). On a 401 it refreshes the session once and replays.
 */
export async function portalFetchResponse(path: string, options: Options = {}): Promise<Response> {
  const session = await getRawPortalSession();
  let res = await send(path, options, session && session.accessToken ? session.accessToken : null);
  if (res.status === 401) {
    const refreshed = await refreshSessionAction().catch(() => null);
    if (refreshed) res = await send(path, options, refreshed.accessToken);
  }
  return res;
}

/**
 * Authenticated backend call for portal pages and actions. On a 401 it
 * refreshes the session once and replays. Returns the unwrapped `data`.
 */
export async function portalFetch<T>(path: string, options: Options = {}): Promise<T> {
  const res = await portalFetchResponse(path, options);

  if (res.status === 204) return undefined as T;
  const json: unknown = await res.json().catch(() => null);
  if (res.status === 429) throw new PortalApiError("rateLimited", 429);
  if (!res.ok) throw new PortalApiError(messageFrom(json, "generic"), res.status);

  if (typeof json === "object" && json !== null && "data" in json) {
    return (json as { data: T }).data;
  }
  return json as T;
}

/** Unauthenticated POST to a `/auth/portal/*` route (origin-checked by the backend). */
export async function portalPublicPost<T>(
  path: string,
  body: unknown,
  extraHeaders: Record<string, string> = {},
): Promise<T> {
  const res = await send(path, { method: "POST", body: JSON.stringify(body), headers: extraHeaders }, null);
  const json: unknown = await res.json().catch(() => null);
  if (res.status === 429) throw new PortalApiError("rateLimited", 429);
  if (!res.ok) throw new PortalApiError(messageFrom(json, "generic"), res.status);
  if (typeof json === "object" && json !== null && "data" in json) {
    return (json as { data: T }).data;
  }
  return json as T;
}
