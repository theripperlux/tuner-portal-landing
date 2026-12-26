import { Coins } from "lucide-react";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import { Link, redirect } from "@/features/portal/navigation";
import { PortalApiError } from "@/features/portal/api";
import { getCreditBalance } from "@/features/portal/billing/api";
import type { Locale } from "@/features/portal/navigation";
import { Container } from "@/features/app-ui/container";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { getPortalSession } from "@/features/portal/auth/session";
import { PortalNav } from "@/features/portal/components/portal-nav";
import { SessionWatcher } from "@/features/portal/components/session-watcher";
import { SignOutButton } from "@/features/portal/components/sign-out-button";

export default async function PortalAppLayout({ children, params }: LayoutProps<"/[locale]/portal">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  // proxy.ts gates this too; this also covers sessions whose refresh failed
  // during this render.
  const session = await getPortalSession();
  if (!session) {
    return redirect({ href: PORTAL_PATHS.login, locale: locale as Locale });
  }
  const t = await getTranslations("Portal");
  const format = await getFormatter();
  // Shown on every page; a failed lookup only hides it.
  let balance: number | null = null;
  try {
    balance = await getCreditBalance();
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <SessionWatcher>
      <div className="border-b border-line bg-bg-raised">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 pb-2">
            <div className="min-w-0">
              <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">{t("badge")}</p>
              <p className="truncate text-lg font-semibold">{session.companyName || session.name}</p>
              <p className="truncate text-sm text-fg-muted">{t("app.signedInAs", { email: session.email })}</p>
            </div>
            <div className="flex items-center gap-3">
              {balance !== null && (
                <Link
                  href={PORTAL_PATHS.billing}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm hover:border-line-strong"
                >
                  <Coins className="size-4 text-brand" aria-hidden />
                  <span className="text-fg-muted">{t("app.balance")}</span>
                  <span className="font-semibold tabular-nums">
                    {t("autoManaged.credits", { amount: format.number(balance, { maximumFractionDigits: 2 }) })}
                  </span>
                </Link>
              )}
              <SignOutButton />
            </div>
          </div>
          <PortalNav />
        </Container>
      </div>
      <Container className="py-10">{children}</Container>
    </SessionWatcher>
  );
}
