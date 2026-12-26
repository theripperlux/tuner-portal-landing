import type { Metadata } from "next";
import { LifeBuoy } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link, redirect } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { IconBadge } from "@/features/app-ui/icon-badge";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { getPortalSession } from "@/features/portal/auth/session";
import { portalMetadata } from "@/features/portal/metadata";
import { PortalApiError } from "@/features/portal/api";
import { getUsage, type UsageMonth } from "@/features/portal/usage/api";
import { UsageCard } from "@/features/portal/usage/usage-card";
import { getAutoManagedEnabled } from "@/features/portal/auto-managed/api";
import { AutoManagedCard } from "@/features/portal/auto-managed/dashboard-card";
import { listApiCalls, listApiKeys } from "@/features/portal/api-keys/api";
import { getCreditBalance } from "@/features/portal/billing/api";
import { GettingStarted, type StartProgress } from "@/features/portal/dashboard/getting-started";
import { AdminPanelCard } from "@/features/portal/dashboard/admin-panel-card";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/dashboard">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaDashboardTitle");
}

export default async function PortalDashboardPage({ params }: PageProps<"/[locale]/portal/dashboard">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const session = await getPortalSession();
  if (!session) {
    return redirect({ href: PORTAL_PATHS.login, locale: locale as Locale });
  }
  const t = await getTranslations("Portal.app");
  let usage: UsageMonth[] | null = null;
  let autoManaged: boolean | null = null;
  let progress: StartProgress | null = null;
  try {
    const [usageRows, managed, keys, calls, balance] = await Promise.all([
      getUsage(),
      getAutoManagedEnabled(),
      listApiKeys(),
      listApiCalls(1),
      getCreditBalance(),
    ]);
    usage = usageRows;
    autoManaged = managed;
    progress = { keys, apiCalls: calls.total, balance };
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t("welcome", { name: session.name })}</h1>
      {progress && <GettingStarted progress={progress} />}
      {autoManaged !== null && <AutoManagedCard enabled={autoManaged} />}
      <AdminPanelCard />
      <div className="grid gap-4 md:grid-cols-2">
        {session.companyName && (
          <Card className="p-6">
            <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">{t("company")}</p>
            <p className="mt-1 text-lg font-semibold">{session.companyName}</p>
          </Card>
        )}
        <Card className="flex gap-4 p-6">
          <IconBadge icon={LifeBuoy} />
          <div>
            <p className="font-semibold">{t("comingSoonTitle")}</p>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t("comingSoonBody")}</p>
            <Link
              href={PORTAL_PATHS.support}
              className="mt-2 inline-block text-sm font-medium text-brand hover:underline"
            >
              {t("openSupport")}
            </Link>
          </div>
        </Card>
      </div>

      {usage && <UsageCard months={usage} />}
    </div>
  );
}
