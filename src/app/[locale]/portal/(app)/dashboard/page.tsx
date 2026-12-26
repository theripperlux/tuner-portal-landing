import type { Metadata } from "next";
import { Coins, FileDown, KeyRound, LifeBuoy, Mail, type LucideIcon } from "lucide-react";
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
  try {
    [usage, autoManaged] = await Promise.all([getUsage(), getAutoManagedEnabled()]);
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t("welcome", { name: session.name })}</h1>
      {autoManaged !== null && <AutoManagedCard enabled={autoManaged} />}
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

      <Card className="p-6">
        <h2 className="font-semibold">{t("startTitle")}</h2>
        <p className="mt-1 text-sm text-fg-muted">{t("startLead")}</p>
        <ol className="mt-5 grid gap-3 md:grid-cols-2">
          {START_STEPS.map((step, index) => (
            <li key={step.key}>
              {step.download ? (
                <a href={step.href} download className={STEP_CLASS}>
                  <StepBody
                    index={index}
                    title={t(`start.${step.key}.title`)}
                    body={t(`start.${step.key}.body`)}
                    icon={step.icon}
                  />
                </a>
              ) : (
                <Link href={step.href} className={STEP_CLASS}>
                  <StepBody
                    index={index}
                    title={t(`start.${step.key}.title`)}
                    body={t(`start.${step.key}.body`)}
                    icon={step.icon}
                  />
                </Link>
              )}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

const STEP_CLASS =
  "flex h-full gap-3 rounded-xl border border-line bg-bg-raised p-4 transition-colors hover:border-line-strong";

const START_STEPS = [
  { key: "guide", href: "/api/portal/api-guide", icon: FileDown, download: true },
  { key: "testKey", href: PORTAL_PATHS.apiKeys, icon: KeyRound, download: false },
  { key: "credits", href: PORTAL_PATHS.billing, icon: Coins, download: false },
  { key: "emails", href: PORTAL_PATHS.settings, icon: Mail, download: false },
] as const;

function StepBody({
  index,
  title,
  body,
  icon: Icon,
}: {
  index: number;
  title: string;
  body: string;
  icon: LucideIcon;
}) {
  return (
    <>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-brand-line bg-brand-soft text-sm font-semibold text-brand">
        {index + 1}
      </span>
      <span>
        <span className="flex items-center gap-1.5 font-medium">
          <Icon className="size-4 text-fg-subtle" aria-hidden />
          {title}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-fg-muted">{body}</span>
      </span>
    </>
  );
}
