import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import { Card } from "@/features/app-ui/card";

import { BillingTabs } from "./billing-tabs";

/** Title + tabs + load-error / empty states shared by the history pages. */
export async function HistoryShell({
  section,
  loadError,
  empty,
  children,
}: {
  section: "orders" | "invoices" | "journal";
  loadError: boolean;
  empty: boolean;
  children: ReactNode;
}) {
  const t = await getTranslations("Portal.billing");
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t(`history.${section}.title`)}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t(`history.${section}.lead`)}</p>
      </div>
      <BillingTabs />
      {loadError ? (
        <Card className="p-6 text-sm text-fg-muted" role="alert">
          {t("loadError")}
        </Card>
      ) : empty ? (
        <Card className="p-10 text-center text-sm text-fg-muted">{t(`history.${section}.empty`)}</Card>
      ) : (
        children
      )}
    </div>
  );
}

export function pageParam(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  return Math.max(1, Number.parseInt(raw ?? "", 10) || 1);
}
