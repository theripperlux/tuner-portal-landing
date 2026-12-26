import "server-only";

import { portalFetch } from "../api";
import type { AccountPricing, BundleDeal, BundleItem, ManagedPrice } from "./types";

function num(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function list(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is Record<string, unknown> => typeof v === "object" && v !== null);
}

function toItem(raw: Record<string, unknown>): BundleItem {
  const service = raw.platformService;
  return {
    category: typeof raw.solutionCategory === "string" ? raw.solutionCategory : null,
    solutionName: typeof raw.solutionName === "string" ? raw.solutionName : null,
    platformService: service === "DTC" || service === "CVN" ? service : null,
    credits: num(raw.credits),
  };
}

/** What the account pays per finished job, with and without Auto-Managed. */
export async function getAccountPricing(): Promise<AccountPricing> {
  const raw = await portalFetch<Record<string, unknown>>("/admin/tenant/my-pricing");
  const managedPrices: ManagedPrice[] = list(raw.managedItems).map((i) => ({
    makeType: str(i.makeType),
    category: str(i.solutionCategory),
    credits: num(i.credits),
  }));
  const bundles: BundleDeal[] = list(raw.priceOverrides).map((o) => ({
    id: str(o._id),
    makeType: str(o.makeType),
    note: str(o.note),
    items: list(o.items).map(toItem),
  }));
  return {
    autoManagedEnabled: raw.autoManagedEnabled === true,
    currency: str(raw.currency) || "EUR",
    baseFileCredits: num(raw.baseFileCredits),
    creditPrice: num(raw.creditPrice),
    dtcFee: num(raw.dtcFee),
    cvnFee: num(raw.cvnFee),
    managedPrices,
    bundles,
  };
}

/** Whether new jobs go to our tuning team by default (the account switch). */
export async function getAutoManagedEnabled(): Promise<boolean> {
  const res = await portalFetch<{ enabled?: unknown }>("/admin/tenant/auto-managed");
  return res.enabled === true;
}
