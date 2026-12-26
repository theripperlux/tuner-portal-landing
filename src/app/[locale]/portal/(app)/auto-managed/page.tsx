import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { PortalApiError } from "@/features/portal/api";
import { portalMetadata } from "@/features/portal/metadata";
import { getAccountPricing } from "@/features/portal/auto-managed/api";
import { HowItWorks } from "@/features/portal/auto-managed/how-it-works";
import { PriceCalculator } from "@/features/portal/auto-managed/price-calculator";
import { PriceList } from "@/features/portal/auto-managed/price-list";
import type { AccountPricing } from "@/features/portal/auto-managed/types";
import { ForwardingForm } from "@/features/portal/settings/forwarding-form";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/auto-managed">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaAutoManagedTitle");
}

/** Auto-Managed in one place: how it works, the account switch, prices and a calculator. */
export default async function PortalAutoManagedPage({ params }: PageProps<"/[locale]/portal/auto-managed">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Portal.autoManaged");

  let pricing: AccountPricing | null = null;
  try {
    pricing = await getAccountPricing();
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
      </div>
      <HowItWorks />
      {pricing ? (
        <>
          <ForwardingForm initial={pricing.autoManagedEnabled} />
          <PriceList pricing={pricing} />
          <PriceCalculator pricing={pricing} />
        </>
      ) : (
        <Card className="p-6 text-sm text-fg-muted" role="alert">
          {t("loadError")}
        </Card>
      )}
    </div>
  );
}
