import type { BillingProfile, CreditPackage, PaymentMethod, VatPreview } from "./types";

type Raw = Record<string, unknown>;

function asRecord(value: unknown): Raw {
  return typeof value === "object" && value !== null ? (value as Raw) : {};
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function num(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  // Decimal128 credit values arrive as { $numberDecimal: "…" }.
  const record = asRecord(value);
  if (typeof record.$numberDecimal === "string") {
    const parsed = Number(record.$numberDecimal);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Same rule as the backend's `calculateFinalPrice`. */
function finalPrice(price: number, type: string, value: number): number {
  if (!type || !value) return price;
  if (type === "fixed") return round2(Math.max(0, price - value));
  if (type === "percentage") return round2(Math.max(0, price * (1 - value / 100)));
  return price;
}

export function toPackage(input: unknown): CreditPackage {
  const r = asRecord(input);
  const listPrice = num(r.price);
  return {
    id: str(r._id),
    name: str(r.name),
    description: str(r.description),
    credits: num(r.credits),
    price: finalPrice(listPrice, str(r.discountType), num(r.discountValue)),
    listPrice,
    currency: str(r.currency) || "EUR",
  };
}

export function toPaymentMethods(input: unknown): PaymentMethod[] {
  const r = asRecord(input);
  const methods: PaymentMethod[] = [];
  if (r.stripeStatus === true) methods.push("stripe");
  if (r.paypalStatus === true) methods.push("paypal");
  if (r.mollieStatus === true) methods.push("mollie");
  return methods;
}

export function toVatPreview(input: unknown): VatPreview {
  const r = asRecord(input);
  return { rate: num(r.vatRate), note: str(r.vatNote), profileComplete: r.hasBillingAddress === true };
}

export function toBillingProfile(input: unknown): BillingProfile {
  const r = asRecord(input);
  return {
    companyName: str(r.companyName),
    firstName: str(r.firstName),
    lastName: str(r.lastName),
    email: str(r.email),
    phone: str(r.phone),
    vatNumber: str(r.vatNumber),
    vatVerified: r.vatVerified === true,
    registrationNumber: str(r.registrationNumber),
    address: str(r.address),
    addressLine2: str(r.addressLine2),
    city: str(r.city),
    zip: str(r.zip),
    state: str(r.state),
    country: str(r.country).toUpperCase(),
  };
}
