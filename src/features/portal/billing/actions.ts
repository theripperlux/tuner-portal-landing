"use server";

import { fail, ok, type ActionResult } from "@/lib/action-result";

import { PortalApiError, portalFetch } from "../api";
import { getPortalSession } from "../auth/session";
import { COUNTRY_CODES } from "../auth/countries";
import { toBillingProfile } from "./mappers";
import {
  BILLING_PROFILE_FIELDS,
  MAX_PROFILE_FIELD_LENGTH,
  MAX_QUANTITY,
  PAYMENT_METHODS,
  REQUIRED_PROFILE_FIELDS,
  type BillingProfile,
  type BillingProfileInput,
  type CartLine,
  type PaymentMethod,
} from "./types";

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function failure<T>(err: unknown): ActionResult<T> {
  return fail(err instanceof PortalApiError ? err.message : "generic");
}

/** Saves the billing profile; the backend verifies an EU VAT number on change. */
export async function saveBillingProfileAction(input: BillingProfileInput): Promise<ActionResult<BillingProfile>> {
  const body = {} as BillingProfileInput;
  for (const field of BILLING_PROFILE_FIELDS) {
    const raw = input[field];
    if (typeof raw !== "string") return fail("invalid");
    const value = raw.trim();
    if (value.length > MAX_PROFILE_FIELD_LENGTH) return fail("invalid");
    if (REQUIRED_PROFILE_FIELDS.includes(field) && !value) return fail("invalid");
    // Optional fields are always sent so clearing one really clears it.
    body[field] = value;
  }
  body.country = body.country.toUpperCase();
  if (!(COUNTRY_CODES as readonly string[]).includes(body.country)) return fail("invalid");
  if (!EMAIL.test(body.email)) return fail("email");

  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    return ok(
      toBillingProfile(
        await portalFetch<unknown>("/api/billing-address", { method: "PUT", body: JSON.stringify(body) }),
      ),
    );
  } catch (err) {
    return failure(err);
  }
}

/** Creates the order and returns the payment page to send the browser to. */
export async function checkoutAction(input: {
  items: CartLine[];
  paymentType: PaymentMethod;
}): Promise<ActionResult<{ checkoutUrl: string }>> {
  if (!PAYMENT_METHODS.includes(input.paymentType)) return fail("invalid");
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) return fail("invalid");
  const seen = new Set<string>();
  for (const item of input.items) {
    if (!OBJECT_ID.test(item.packageId) || seen.has(item.packageId)) return fail("invalid");
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) return fail("invalid");
    seen.add(item.packageId);
  }

  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    const res = await portalFetch<{ checkoutUrl?: unknown }>("/admin/billing/checkout", {
      method: "POST",
      body: JSON.stringify({
        items: input.items.map((i) => ({ packageId: i.packageId, quantity: i.quantity })),
        paymentType: input.paymentType,
      }),
    });
    const url = typeof res.checkoutUrl === "string" ? res.checkoutUrl : "";
    // Only ever send the browser to an https payment page.
    if (!url.startsWith("https://")) return fail("generic");
    return ok({ checkoutUrl: url });
  } catch (err) {
    return failure(err);
  }
}
