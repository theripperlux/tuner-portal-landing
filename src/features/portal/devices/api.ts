import "server-only";

import { portalFetch } from "../api";
import { DEVICE_VENDORS, type DeviceKey, type DeviceStatus } from "./vendors";

/** Which tool accounts are connected and active. Never returns the secrets. */
export async function getDeviceStatuses(): Promise<Record<DeviceKey, DeviceStatus>> {
  const raw = await portalFetch<Record<string, unknown>>("/admin/slave-credentials");
  const out = {} as Record<DeviceKey, DeviceStatus>;
  for (const vendor of DEVICE_VENDORS) {
    const entry = raw[vendor.key];
    const row = typeof entry === "object" && entry !== null ? (entry as Record<string, unknown>) : {};
    out[vendor.key] = {
      hasCredentials: row.hasCredentials === true,
      isActive: row.isActive === true,
      autoDecode: vendor.slave ? row.autoDecode !== false : null,
    };
  }
  return out;
}
