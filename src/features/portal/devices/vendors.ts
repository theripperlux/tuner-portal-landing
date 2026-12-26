/**
 * The tool accounts an account can connect: the five slave tools (decode /
 * encode of slave reads) plus its own DTC and CVN accounts. Mirrors the
 * backend's `admin/slave-credentials/<path>` routes and their DTO fields.
 */
export const DEVICE_VENDORS = [
  { key: "alienTech", path: "alien-tech", fields: ["clientId", "clientSecret", "customerId"], slave: true },
  { key: "autoTuner", path: "auto-tuner", fields: ["apiKey", "tunerId"], slave: true },
  { key: "autoFlasher", path: "auto-flasher", fields: ["apiKey"], slave: true },
  { key: "flexSlave", path: "flex-slave", fields: ["apiKey"], slave: true },
  { key: "bFlash", path: "bflash", fields: ["apiKey", "apiToken"], slave: true },
  { key: "dtc", path: "dtc", fields: ["apiKey"], slave: false },
  { key: "cvn", path: "cvn", fields: ["apiKey"], slave: false },
] as const;

export type DeviceVendor = (typeof DEVICE_VENDORS)[number];
export type DeviceKey = DeviceVendor["key"];

export interface DeviceStatus {
  hasCredentials: boolean;
  isActive: boolean;
  /** Slave tools only: decode uploads automatically (default on). */
  autoDecode: boolean | null;
}

export function vendorOf(key: string): DeviceVendor | null {
  return DEVICE_VENDORS.find((v) => v.key === key) ?? null;
}
