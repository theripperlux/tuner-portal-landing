import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { PaymentResult } from "@/features/portal/billing/payment-result";
import { portalMetadata } from "@/features/portal/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/billing/success">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaBillingTitle");
}

/** The payment gateway returns here (via the backend's /billing/*-payment). */
export default async function PortalBillingSuccessPage({
  params,
  searchParams,
}: PageProps<"/[locale]/portal/billing/success">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const raw = (await searchParams).orderId;
  const orderId = Array.isArray(raw) ? (raw[0] ?? null) : (raw ?? null);
  return <PaymentResult variant="success" orderId={orderId} />;
}
