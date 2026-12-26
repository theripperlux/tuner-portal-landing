import { getTranslations } from "next-intl/server";
import { ArrowRight, LayoutDashboard } from "lucide-react";

import { Link } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";

import { PORTAL_PATHS } from "../auth/constants";

/**
 * Offer of our hosted admin panel (the full admin app on a tunerportal.com
 * subdomain): the account then builds only its own customer site. Asking
 * opens a pre-filled support ticket — the setup is done by our team.
 */
export async function AdminPanelCard() {
  const t = await getTranslations("Portal.app.adminPanel");
  return (
    <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-fg-muted">
        <LayoutDashboard className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t("title")}</p>
        <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t("body")}</p>
      </div>
      <Link
        href={{ pathname: PORTAL_PATHS.supportNew, query: { topic: "admin-panel" } }}
        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
      >
        {t("action")}
        <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
      </Link>
    </Card>
  );
}
