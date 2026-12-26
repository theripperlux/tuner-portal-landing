import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { PortalApiError } from "@/features/portal/api";
import { getPortalSession } from "@/features/portal/auth/session";
import { portalMetadata } from "@/features/portal/metadata";
import { getLowCreditThreshold, getNotificationOptions } from "@/features/portal/settings/api";
import { LowCreditForm } from "@/features/portal/settings/low-credit-form";
import { NotificationsForm } from "@/features/portal/settings/notifications-form";
import { PasswordForm } from "@/features/portal/settings/password-form";
import { DomainsForm } from "@/features/portal/settings/domains-form";
import { getDeviceStatuses } from "@/features/portal/devices/api";
import { DeviceCredentials } from "@/features/portal/devices/device-credentials";
import type { NotificationOption } from "@/features/portal/settings/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/settings">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaSettingsTitle");
}

export default async function PortalSettingsPage({ params }: PageProps<"/[locale]/portal/settings">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Portal.settings");
  const session = await getPortalSession();

  let options: NotificationOption[] | null = null;
  let lowCredit: number | null = null;
  let devices: Awaited<ReturnType<typeof getDeviceStatuses>> | null = null;
  try {
    [options, lowCredit, devices] = await Promise.all([
      getNotificationOptions(),
      getLowCreditThreshold(),
      getDeviceStatuses(),
    ]);
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
      </div>
      {options ? (
        <NotificationsForm options={options} email={session ? session.email : ""} />
      ) : (
        <Card className="p-6 text-sm text-fg-muted" role="alert">
          {t("loadError")}
        </Card>
      )}
      {lowCredit !== null && <LowCreditForm initial={lowCredit} />}
      {devices && <DeviceCredentials initial={devices} />}
      <DomainsForm />
      <PasswordForm />
    </div>
  );
}
