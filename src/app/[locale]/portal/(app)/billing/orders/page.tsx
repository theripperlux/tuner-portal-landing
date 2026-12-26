import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { listOrders } from "@/features/portal/billing/history-api";
import { HistoryShell, pageParam } from "@/features/portal/billing/history-shell";
import type { OrderStatus } from "@/features/portal/billing/history-types";
import { Pager } from "@/features/portal/billing/pager";
import { portalMetadata } from "@/features/portal/metadata";

const STATUS_TONE: Record<OrderStatus, string> = {
  pending: "bg-warning-soft text-warning",
  completed: "bg-success-soft text-success",
  failed: "bg-surface-2 text-fg-muted",
  refunded: "bg-surface-2 text-fg-muted",
};

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/billing/orders">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaOrdersTitle");
}

export default async function PortalOrdersPage({ params, searchParams }: PageProps<"/[locale]/portal/billing/orders">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const pageNumber = pageParam((await searchParams).page);
  const t = await getTranslations("Portal.billing.history");
  const format = await getFormatter();
  // Unknown values (a new backend enum) fall back to the raw value.
  const labelOr = (key: string, raw: string): string =>
    t.has(key as Parameters<typeof t>[0]) ? t(key as Parameters<typeof t>[0]) : raw;

  let result: Awaited<ReturnType<typeof listOrders>> | null = null;
  try {
    result = await listOrders(pageNumber);
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <HistoryShell section="orders" loadError={!result} empty={!!result && result.rows.length === 0}>
      {result && (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-line text-xs tracking-wide text-fg-subtle uppercase">
                  <th className="px-4 py-3 text-start font-medium">{t("colDate")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("colPackages")}</th>
                  <th className="px-4 py-3 text-end font-medium">{t("colCredits")}</th>
                  <th className="px-4 py-3 text-end font-medium">{t("colTotal")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("colPayment")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("colStatus")}</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((o) => (
                  <tr key={o.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                      {o.createdAt
                        ? format.dateTime(new Date(o.createdAt), { dateStyle: "medium", timeStyle: "short" })
                        : "—"}
                    </td>
                    <td className="px-4 py-3">{o.packageName || "—"}</td>
                    <td className="px-4 py-3 text-end">{format.number(o.credits)}</td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      {format.number(o.total, { style: "currency", currency: o.currency })}
                    </td>
                    <td className="px-4 py-3 text-fg-muted">
                      {o.paymentType ? labelOr(`payment.${o.paymentType}`, o.paymentType) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", STATUS_TONE[o.status])}>
                        {t(`orderStatus.${o.status}`)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pager pathname={PORTAL_PATHS.billingOrders} page={result.page} totalPages={result.totalPages} />
        </>
      )}
    </HistoryShell>
  );
}
