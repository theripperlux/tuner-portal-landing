import "server-only";

import { portalFetch } from "../api";
import type { NotificationOption } from "./types";

type Raw = Record<string, unknown>;

function asRecord(value: unknown): Raw {
  return typeof value === "object" && value !== null ? (value as Raw) : {};
}

/** The emails this account can get (backend-narrowed for API accounts) with the current choice. */
export async function getNotificationOptions(): Promise<NotificationOption[]> {
  const [catalog, own] = await Promise.all([
    portalFetch<unknown[]>("/admin/notification-preferences/catalog"),
    portalFetch<unknown>("/admin/notification-preferences/me"),
  ]);
  const prefs = asRecord(asRecord(own).preferences);
  return catalog.map((entry) => {
    const e = asRecord(entry);
    const type = typeof e.type === "string" ? e.type : "";
    return {
      type,
      label: typeof e.label === "string" ? e.label : type,
      email: asRecord(prefs[type]).email === true,
    };
  });
}

/** The account's default: forward new files to the platform (Auto-Managed). */
export async function getForwardingDefault(): Promise<boolean> {
  const res = asRecord(await portalFetch<unknown>("/admin/tenant/auto-managed"));
  return res.enabled === true;
}

/** Low-credit warning level; 0 = off. */
export async function getLowCreditThreshold(): Promise<number> {
  const res = asRecord(await portalFetch<unknown>("/admin/tenant/low-credit-warning"));
  return typeof res.threshold === "number" ? res.threshold : 0;
}
