"use server";

import { fail, ok, type ActionResult } from "@/lib/action-result";

import { PortalApiError, portalFetch } from "../api";
import { getPortalSession } from "../auth/session";
import { getNotificationOptions } from "./api";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "./types";

function failure<T>(err: unknown): ActionResult<T> {
  return fail(err instanceof PortalApiError ? err.message : "generic");
}

/**
 * Saves the email switch per type. Only types the backend offers this
 * account are sent; the (unused) browser channel is left untouched.
 */
export async function saveNotificationsAction(choices: Record<string, boolean>): Promise<ActionResult<true>> {
  if (typeof choices !== "object" || choices === null) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    const offered = new Set((await getNotificationOptions()).map((o) => o.type));
    const preferences: Record<string, { email: boolean }> = {};
    for (const [type, email] of Object.entries(choices)) {
      if (!offered.has(type) || typeof email !== "boolean") return fail("invalid");
      preferences[type] = { email };
    }
    await portalFetch<unknown>("/admin/notification-preferences/me", {
      method: "PATCH",
      body: JSON.stringify({ preferences }),
    });
    return ok(true as const);
  } catch (err) {
    return failure(err);
  }
}

/** Changing the password signs out every session (the backend revokes the refresh token). */
export async function changePasswordAction(input: { current: string; next: string }): Promise<ActionResult<true>> {
  const { current, next } = input;
  if (typeof current !== "string" || typeof next !== "string") return fail("invalid");
  if (!current || current.length > MAX_PASSWORD_LENGTH) return fail("invalid");
  if (next.length < MIN_PASSWORD_LENGTH) return fail("passwordShort");
  if (next.length > MAX_PASSWORD_LENGTH) return fail("tooLong");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    await portalFetch<unknown>("/admin/me/password", {
      method: "PATCH",
      body: JSON.stringify({ oldPassword: current, newPassword: next }),
    });
    return ok(true as const);
  } catch (err) {
    return failure(err);
  }
}

export interface DnsRecordView {
  type: "A" | "CNAME" | "";
  name: string;
  value: string;
}

export interface AddedDomains {
  adminDomain: string;
  customerDomain: string;
  dns: { admin: DnsRecordView; customer: DnsRecordView };
}

const HOST_INPUT = /^[A-Za-z0-9.\-:/]{3,260}$/;

/**
 * Gives this API account its own two addresses. From then on it is a
 * regular tenant: it signs in on its admin panel; the API keys keep working.
 */
export async function addOwnDomainsAction(input: {
  adminDomain: string;
  customerDomain: string;
}): Promise<ActionResult<AddedDomains>> {
  const adminDomain = typeof input.adminDomain === "string" ? input.adminDomain.trim() : "";
  const customerDomain = typeof input.customerDomain === "string" ? input.customerDomain.trim() : "";
  if (!HOST_INPUT.test(adminDomain) || !HOST_INPUT.test(customerDomain)) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    const added = await portalFetch<AddedDomains>("/admin/tenant/domains", {
      method: "POST",
      body: JSON.stringify({ adminDomain, customerDomain }),
    });
    return ok(added);
  } catch (err) {
    return failure(err);
  }
}

/** Default for new files; each API request can still choose with `managed`. */
export async function setForwardingDefaultAction(enabled: boolean): Promise<ActionResult<boolean>> {
  if (typeof enabled !== "boolean") return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    await portalFetch<unknown>("/admin/tenant/auto-managed", {
      method: "PATCH",
      body: JSON.stringify({ enabled }),
    });
    return ok(enabled);
  } catch (err) {
    return failure(err);
  }
}

/** Low-credit warning level (email + `credits.low` webhook); 0 = off. */
export async function setLowCreditThresholdAction(threshold: number): Promise<ActionResult<number>> {
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1_000_000) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  const rounded = Math.round(threshold * 100) / 100;
  try {
    await portalFetch<unknown>("/admin/tenant/low-credit-warning", {
      method: "PATCH",
      body: JSON.stringify({ threshold: rounded }),
    });
    return ok(rounded);
  } catch (err) {
    return failure(err);
  }
}
