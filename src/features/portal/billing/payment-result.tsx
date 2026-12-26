import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { ButtonLink } from "@/features/app-ui/button-link";
import { Card } from "@/features/app-ui/card";

import { PortalApiError } from "../api";
import { PORTAL_PATHS } from "../auth/constants";
import { getCreditBalance } from "./api";
import { listOrders } from "./history-api";
import type { OrderStatus } from "./history-types";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

type Outcome = "success" | "processing" | "failed";

/**
 * The order's real state decides what we say — the URL alone proves
 * nothing (anyone can open /billing/success). The order the gateway just
 * returned from is the newest, so the first page of orders is enough.
 */
async function orderStatus(orderId: string | null): Promise<OrderStatus | null> {
  if (!orderId || !OBJECT_ID.test(orderId)) return null;
  try {
    const page = await listOrders(1);
    const order = page.rows.find((o) => o.id === orderId);
    return order ? order.status : null;
  } catch (err) {
    if (err instanceof PortalApiError) return null;
    throw err;
  }
}

export async function PaymentResult({ variant, orderId }: { variant: "success" | "failed"; orderId: string | null }) {
  const t = await getTranslations("Portal.billing.result");
  const format = await getFormatter();
  const status = await orderStatus(orderId);

  let outcome: Outcome = "failed";
  if (status === "completed") outcome = "success";
  else if (status === "pending" && variant === "success") outcome = "processing";
  else if (status === null && variant === "success") outcome = "processing";

  let balance: number | null = null;
  if (outcome === "success") {
    try {
      balance = await getCreditBalance();
    } catch (err) {
      if (!(err instanceof PortalApiError)) throw err;
    }
  }
  const Icon = outcome === "success" ? CheckCircle2 : outcome === "processing" ? Clock : XCircle;
  const tone = outcome === "success" ? "text-success" : outcome === "processing" ? "text-warning" : "text-brand";

  return (
    <Card className="mx-auto max-w-lg p-8 text-center">
      <Icon className={`mx-auto size-10 ${tone}`} aria-hidden />
      <h1 className="mt-4 text-2xl font-semibold">{t(`${outcome}.title`)}</h1>
      <p className="mt-2 text-sm leading-relaxed text-fg-muted">{t(`${outcome}.body`)}</p>
      {balance !== null && <p className="mt-4 text-sm">{t("balance", { amount: format.number(balance) })}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href={outcome === "failed" ? PORTAL_PATHS.billing : PORTAL_PATHS.billingOrders} variant="secondary">
          {outcome === "failed" ? t("backToCredits") : t("toOrders")}
        </ButtonLink>
        {outcome === "success" && <ButtonLink href={PORTAL_PATHS.fileServices}>{t("toFileServices")}</ButtonLink>}
      </div>
    </Card>
  );
}
