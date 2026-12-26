import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { getPortalSession } from "@/features/portal/auth/session";
import { getBillingProfile } from "@/features/portal/billing/api";
import { countryOptions } from "@/features/portal/auth/countries";
import { BillingProfileForm } from "@/features/portal/billing/billing-profile-form";
import type { BillingProfile } from "@/features/portal/billing/types";
import { portalMetadata } from "@/features/portal/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/billing/profile">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaBillingProfileTitle");
}

export default async function PortalBillingProfilePage({ params }: PageProps<"/[locale]/portal/billing/profile">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Portal.billing.profile");

  let profile: BillingProfile | null = null;
  try {
    profile = await getBillingProfile();
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }
  // A first-time profile starts from the account's company name and email.
  const isNew = profile !== null && !profile.address;
  if (profile && isNew) {
    const session = await getPortalSession();
    if (session) {
      profile = {
        ...profile,
        companyName: profile.companyName || session.companyName,
        email: profile.email || session.email,
      };
    }
  }

  return (
    <div className="space-y-6">
      <Link href={PORTAL_PATHS.billing} className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">
        <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
        {t("back")}
      </Link>
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
      </div>
      {profile ? (
        <BillingProfileForm initial={profile} returnToShop={isNew} countries={countryOptions(locale)} />
      ) : (
        <Card className="p-6 text-sm text-fg-muted" role="alert">
          {t("loadError")}
        </Card>
      )}
    </div>
  );
}
