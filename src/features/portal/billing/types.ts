export type PaymentMethod = "stripe" | "paypal" | "mollie";
export const PAYMENT_METHODS: readonly PaymentMethod[] = ["stripe", "paypal", "mollie"];

export interface CreditPackage {
  id: string;
  name: string;
  description: string;
  credits: number;
  /** Net price after the package's own discount (what checkout charges, before VAT). */
  price: number;
  /** Net price before that discount; equal to `price` when there is none. */
  listPrice: number;
  currency: string;
}

export interface VatPreview {
  rate: number;
  note: string;
  profileComplete: boolean;
}

export interface BillingProfile {
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  vatNumber: string;
  vatVerified: boolean;
  registrationNumber: string;
  address: string;
  addressLine2: string;
  city: string;
  zip: string;
  state: string;
  country: string;
}

export const BILLING_PROFILE_FIELDS = [
  "companyName",
  "firstName",
  "lastName",
  "email",
  "phone",
  "vatNumber",
  "registrationNumber",
  "address",
  "addressLine2",
  "city",
  "zip",
  "state",
  "country",
] as const;
export type BillingProfileField = (typeof BILLING_PROFILE_FIELDS)[number];
export type BillingProfileInput = Record<BillingProfileField, string>;

/** Required to buy anything (backend `isTenantBillingAddressComplete`). */
export const REQUIRED_PROFILE_FIELDS: readonly BillingProfileField[] = ["email", "address", "city", "zip", "country"];

export interface CartLine {
  packageId: string;
  quantity: number;
}

export const MAX_QUANTITY = 99;
export const MAX_PROFILE_FIELD_LENGTH = 200;
