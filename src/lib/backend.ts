import "server-only";

import { headers } from "next/headers";

const BACKEND_URL = (process.env.BACKEND_API_URL ?? "http://localhost:2600").replace(/\/+$/, "");
const TIMEOUT_MS = 10_000;

export class BackendError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/**
 * Lets the backend rate-limit per real visitor: every call arrives from this
 * server's IP, so the visitor's IP is forwarded, signed with the shared
 * secret. The backend ignores `x-client-ip` unless the secret matches.
 */
async function clientIdentityHeaders(): Promise<Record<string, string>> {
  const secret = process.env.INTERNAL_PROXY_SECRET;
  if (!secret) return {};

  const incoming = await headers();
  // x-real-ip is set by nginx from the TCP peer. For X-Forwarded-For take the
  // LAST hop: earlier entries can be supplied by the browser itself.
  const realIp = incoming.get("x-real-ip");
  const forwardedFor = incoming.get("x-forwarded-for");
  let ip = "";
  if (realIp) {
    ip = realIp.trim();
  } else if (forwardedFor) {
    const hops = forwardedFor.split(",");
    ip = (hops[hops.length - 1] ?? "").trim();
  }
  if (!ip) return {};
  return { "x-client-ip": ip, "x-internal-proxy-secret": secret };
}

function messageFrom(body: unknown): string {
  if (typeof body === "object" && body !== null && "message" in body) {
    const message = (body as { message: unknown }).message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string" && message) return message;
  }
  return "generic";
}

/**
 * POST to a public backend endpoint. Server-only: the backend URL and the
 * proxy secret never reach the browser. Throws `BackendError` carrying the
 * backend's own message, or an `ActionErrorCode` (translated by the form)
 * when the failure happened before/around the backend.
 */
export async function postPublic<T>(
  path: string,
  body: unknown,
  extraHeaders: Record<string, string> = {},
): Promise<T> {
  return requestPublic<T>("POST", path, body, extraHeaders);
}

/** GET from a public backend endpoint (same error handling as `postPublic`). */
export async function getPublic<T>(path: string, extraHeaders: Record<string, string> = {}): Promise<T> {
  return requestPublic<T>("GET", path, undefined, extraHeaders);
}

async function requestPublic<T>(
  method: "GET" | "POST",
  path: string,
  body: unknown,
  extraHeaders: Record<string, string>,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}${path}`, {
      method,
      headers: {
        ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
        ...(await clientIdentityHeaders()),
        ...extraHeaders,
      },
      body: method === "POST" ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new BackendError("unreachable", 503);
  }

  const json: unknown = await res.json().catch(() => null);
  if (res.status === 429) throw new BackendError("rateLimited", 429);
  if (!res.ok) throw new BackendError(messageFrom(json), res.status);

  // The API wraps successful responses as { data, message }.
  if (typeof json === "object" && json !== null && "data" in json) {
    return (json as { data: T }).data;
  }
  return json as T;
}
