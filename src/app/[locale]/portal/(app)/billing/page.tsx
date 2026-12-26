import type { Metadata } from "next";
import { Building2, Coins } from "lucide-react";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { getCreditBalance, getPaymentMethods, getVatPreview, listCreditPackages } from "@/features/portal/billing/api";
import { BillingTabs } from "@/features/portal/billing/billing-tabs";
import { CreditShop } from "@/features/portal/billing/credit-shop";
import { portalMetadata } from "@/features/portal/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/billing">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaBillingTitle");
}

export default async function PortalBillingPage({ params }: PageProps<"/[locale]/portal/billing">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Portal.billing");
  const format = await getFormatter();

  let data: Awaited<ReturnType<typeof load>> | null = null;
  try {
    data = await load();
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
        <p className="mt-2 text-sm">
          <Link href={PORTAL_PATHS.autoManaged} className="font-medium text-brand hover:underline">
            {t("calculatorLink")}
          </Link>
        </p>
      </div>
      <BillingTabs />

      {!data ? (
        <Card className="p-6 text-sm text-fg-muted" role="alert">
          {t("loadError")}
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="flex items-center gap-4 p-5">
              <Coins className="size-6 shrink-0 text-brand" aria-hidden />
              <div>
                <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">{t("balance")}</p>
                <p className="text-2xl font-semibold">{t("creditsAmount", { amount: format.number(data.balance) })}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-4 p-5">
              <Building2 className="size-6 shrink-0 text-fg-subtle" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">{t("profileTitle")}</p>
                <p className="text-sm">{data.vat.profileComplete ? t("profileComplete") : t("profileIncomplete")}</p>
              </div>
              <Link
                href={PORTAL_PATHS.billingProfile}
                className="shrink-0 text-sm font-medium text-brand hover:underline"
              >
                {data.vat.profileComplete ? t("profileEdit") : t("profileFill")}
              </Link>
            </Card>
          </div>
          <CreditShop packages={data.packages} methods={data.methods} vat={data.vat} />
        </>
      )}
    </div>
  );
}

async function load() {
  const [balance, packages, methods, vat] = await Promise.all([
    getCreditBalance(),
    listCreditPackages(),
    getPaymentMethods(),
    getVatPreview(),
  ]);
  return { balance, packages, methods, vat };
}
