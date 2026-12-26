import { getTranslations } from "next-intl/server";
import { ArrowRight, Sparkles } from "lucide-react";

import { Link } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";

import { PORTAL_PATHS } from "../auth/constants";

/** Dashboard pointer to Auto-Managed: what it does, whether it is on, where to see prices. */
export async function AutoManagedCard({ enabled }: { enabled: boolean }) {
  const t = await getTranslations("Portal.autoManaged.card");
  return (
    <Card className={cn("flex flex-col gap-4 p-6 sm:flex-row sm:items-center", enabled && "border-brand-line")}>
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          enabled ? "bg-brand-soft text-brand" : "bg-surface-2 text-fg-muted",
        )}
      >
        <Sparkles className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {t("title")}
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-xs font-medium",
              enabled ? "border-brand-line text-brand" : "border-line text-fg-muted",
            )}
          >
            {enabled ? t("on") : t("off")}
          </span>
        </p>
        <p className="mt-1 text-sm leading-relaxed text-fg-muted">{enabled ? t("bodyOn") : t("bodyOff")}</p>
      </div>
      <Link
        href={PORTAL_PATHS.autoManaged}
        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
      >
        {t("action")}
        <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
      </Link>
    </Card>
  );
}
