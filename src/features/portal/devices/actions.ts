"use server";

import { fail, ok, type ActionResult } from "@/lib/action-result";

import { PortalApiError, portalFetch } from "../api";
import { getPortalSession } from "../auth/session";
import { vendorOf } from "./vendors";

function failure<T>(err: unknown): ActionResult<T> {
  return fail(err instanceof PortalApiError ? err.message : "generic");
}

/**
 * Saves new values for one tool account. Only filled-in fields are sent, so
 * the backend keeps every saved value that wasn't replaced.
 */
export async function saveDeviceCredentialsAction(
  key: string,
  values: Record<string, string>,
): Promise<ActionResult<{ isActive: boolean }>> {
  const vendor = vendorOf(key);
  if (!vendor || typeof values !== "object" || values === null) return fail("invalid");
  const body: Record<string, string> = {};
  for (const field of vendor.fields) {
    const value = values[field];
    if (typeof value === "string" && value.trim()) {
      if (value.length > 2000) return fail("tooLong");
      body[field] = value.trim();
    }
  }
  if (Object.keys(body).length === 0) return fail("required");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    const res = await portalFetch<{ isActive?: unknown }>(`/admin/slave-credentials/${vendor.path}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    return ok({ isActive: res.isActive === true });
  } catch (err) {
    return failure(err);
  }
}

/** Switches a connected tool account on or off. */
export async function toggleDeviceAction(key: string, isActive: boolean): Promise<ActionResult<boolean>> {
  const vendor = vendorOf(key);
  if (!vendor || typeof isActive !== "boolean") return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    const res = await portalFetch<{ isActive?: unknown }>(`/admin/slave-credentials/${vendor.path}/toggle`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });
    return ok(res.isActive === true);
  } catch (err) {
    return failure(err);
  }
}

/** Slave tools: decode uploads automatically, or accept them as they are. */
export async function setAutoDecodeAction(key: string, enabled: boolean): Promise<ActionResult<boolean>> {
  const vendor = vendorOf(key);
  if (!vendor || !vendor.slave || typeof enabled !== "boolean") return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    await portalFetch<unknown>("/admin/slave-credentials/auto-decode", {
      method: "PATCH",
      body: JSON.stringify({ device: vendor.key, enabled }),
    });
    return ok(enabled);
  } catch (err) {
    return failure(err);
  }
}
