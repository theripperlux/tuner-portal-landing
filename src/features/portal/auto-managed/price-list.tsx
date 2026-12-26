import { getFormatter, getTranslations } from "next-intl/server";
import { BadgePercent, Users, Wrench } from "lucide-react";

import { Card } from "@/features/app-ui/card";

import { CATEGORY_ORDER, VEHICLE_ORDER, labelOf, sortBy } from "./labels";
import type { AccountPricing, BundleItem } from "./types";

/** Every price the account pays per finished job, with and without Auto-Managed. */
export async function PriceList({ pricing }: { pricing: AccountPricing }) {
  const t = await getTranslations("Portal.autoManaged");
  const format = await getFormatter();
  const credits = (n: number) =>
    t("credits", { amount: format.number(n, { maximumFractionDigits: 2 }) });

  const prices = pricing.managedPrices.filter(
    (p) => p.category.toUpperCase() !== "DTC",
  );
  const vehicles = sortBy(
    VEHICLE_ORDER,
    prices.map((p) => p.makeType),
  );
  const categories = sortBy(
    CATEGORY_ORDER,
    prices.map((p) => p.category),
  );
  const priceOf = (vehicle: string, category: string) => {
    const row = prices.find(
      (p) => p.makeType === vehicle && p.category === category,
    );
    return row ? row.credits : null;
  };
  const itemName = (item: BundleItem) => {
    if (item.platformService === "DTC") return t("prices.dtcServiceName");
    if (item.platformService === "CVN") return t("prices.cvnServiceName");
    if (item.solutionName) return item.solutionName;
    return labelOf(t, "categories", item.category ?? "");
  };

  return (
    <Card className="space-y-6 p-6">
      <div>
        <h2 className="font-semibold">{t("prices.title")}</h2>
        <p className="mt-1 text-sm leading-relaxed text-fg-muted">
          {t("prices.lead")}
        </p>
        {pricing.creditPrice > 0 && (
          <p className="mt-2 text-sm text-fg-muted">
            {t("prices.creditValue", {
              price: format.number(pricing.creditPrice, {
                style: "currency",
                currency: pricing.currency,
              }),
            })}
          </p>
        )}
      </div>

      <section>
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Wrench className="size-4 text-brand" aria-hidden />
          {t("prices.managedTitle")}
        </h3>
        {vehicles.length === 0 ? (
          <p className="mt-2 text-sm text-fg-muted">{t("prices.noPrices")}</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-medium tracking-wide text-fg-subtle uppercase">
                  <th className="py-2 pe-4 text-start font-medium">
                    {t("prices.category")}
                  </th>
                  {vehicles.map((v) => (
                    <th
                      key={v}
                      className="py-2 pe-4 text-end font-medium last:pe-0"
                    >
                      {labelOf(t, "vehicles", v)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c} className="border-b border-line last:border-0">
                    <td className="py-2.5 pe-4">
                      {labelOf(t, "categories", c)}
                    </td>
                    {vehicles.map((v) => {
                      const value = priceOf(v, c);
                      return (
                        <td
                          key={v}
                          className="py-2.5 pe-4 text-end tabular-nums last:pe-0"
                        >
                          {value === null ? "—" : credits(value)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-2 text-xs leading-relaxed text-fg-subtle">
          {t("prices.dtcOnly", { credits: credits(pricing.dtcFee) })}
        </p>
      </section>

      <section>
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Users className="size-4 text-fg-subtle" aria-hidden />
          {t("prices.ownTitle")}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">
          {t("prices.ownBody", { credits: credits(pricing.baseFileCredits) })}
        </p>
      </section>

      <section>
        <h3 className="text-sm font-semibold">{t("prices.servicesTitle")}</h3>
        <ul className="mt-2 space-y-1 text-sm text-fg-muted">
          <li>
            {t("prices.dtcService", { credits: credits(pricing.dtcFee) })}
          </li>
          <li>
            {t("prices.cvnService", { credits: credits(pricing.cvnFee) })}
          </li>
        </ul>
        <p className="mt-2 text-xs leading-relaxed text-fg-subtle">
          {t("prices.servicesNote")}
        </p>
      </section>

      {pricing.bundles.length > 0 && (
        <section>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <BadgePercent
              className="size-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden
            />
            {t("prices.bundlesTitle")}
          </h3>
          <p className="mt-1 text-sm text-fg-muted">
            {t("prices.bundlesLead")}
          </p>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {pricing.bundles.map((deal) => (
              <li
                key={deal.id}
                className="rounded-xl border border-emerald-600/25 bg-success-soft p-4 text-sm dark:border-emerald-400/25"
              >
                <p className="font-medium">
                  {labelOf(t, "vehicles", deal.makeType)}
                  {deal.note && (
                    <span className="font-normal text-fg-muted">
                      {" "}
                      · {deal.note}
                    </span>
                  )}
                </p>
                <ul className="mt-2 space-y-0.5 text-fg-muted">
                  {deal.items.map((item, i) => (
                    <li key={i}>
                      {t("prices.bundleItem", {
                        name: itemName(item),
                        credits: credits(item.credits),
                      })}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-xs leading-relaxed text-fg-subtle">
        {t("chargedNote")}
      </p>
    </Card>
  );
}
