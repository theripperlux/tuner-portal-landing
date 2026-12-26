import "server-only";

import { headers } from "next/headers";

export const BACKEND_URL = (process.env.BACKEND_API_URL ?? "http://localhost:2600").replace(/\/+$/, "");

/**
 * Lets the backend rate-limit per real visitor: every portal call arrives
 * from this server's IP, so the visitor's IP is forwarded, signed with the
 * shared secret. Empty outside a request scope or without the secret.
 */
export async function clientIdentityHeaders(): Promise<Record<string, string>> {
  const secret = process.env.INTERNAL_PROXY_SECRET;
  if (!secret) return {};
  let ip = "";
  try {
    const incoming = await headers();
    // x-real-ip is set by nginx from the TCP peer. For X-Forwarded-For take
    // the LAST hop: earlier entries can be supplied by the browser itself.
    const realIp = incoming.get("x-real-ip");
    const forwardedFor = incoming.get("x-forwarded-for");
    if (realIp) {
      ip = realIp.trim();
    } else if (forwardedFor) {
      const hops = forwardedFor.split(",");
      ip = (hops[hops.length - 1] ?? "").trim();
    }
  } catch {
    return {};
  }
  if (!ip) return {};
  return { "x-client-ip": ip, "x-internal-proxy-secret": secret };
}

/**
 * Origin of the incoming request (`proto://host`), read server-side. Sent to
 * the backend as `x-forwarded-origin`: the backend serves the portal only to
 * origins in its `PORTAL_ORIGIN` list. Null outside a request scope.
 */
export async function incomingRequestOrigin(): Promise<string | null> {
  try {
    const incoming = await headers();
    const host = incoming.get("host");
    if (!host) return null;
    const proto = incoming.get("x-forwarded-proto") ?? "http";
    return `${proto}://${host}`;
  } catch {
    return null;
  }
}
