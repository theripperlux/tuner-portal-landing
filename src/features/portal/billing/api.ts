import "server-only";

import { portalFetch } from "../api";
import { toBillingProfile, toPackage, toPaymentMethods, toVatPreview } from "./mappers";
import type { BillingProfile, CreditPackage, PaymentMethod, VatPreview } from "./types";

export async function getCreditBalance(): Promise<number> {
  const res = await portalFetch<{ credits?: unknown }>("/admin/billing/credit");
  return typeof res.credits === "number" ? res.credits : Number(res.credits) || 0;
}

export async function listCreditPackages(): Promise<CreditPackage[]> {
  const list = await portalFetch<unknown[]>("/admin/billing/packages");
  return list.map(toPackage).filter((p) => p.id && p.credits > 0);
}

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  return toPaymentMethods(await portalFetch<unknown>("/admin/billing/platform-settings"));
}

export async function getVatPreview(): Promise<VatPreview> {
  return toVatPreview(await portalFetch<unknown>("/admin/billing/vat-preview"));
}

export async function getBillingProfile(): Promise<BillingProfile> {
  return toBillingProfile(await portalFetch<unknown>("/api/billing-address"));
}
