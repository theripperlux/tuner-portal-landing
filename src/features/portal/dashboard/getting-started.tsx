import { getTranslations } from "next-intl/server";
import { Check, Coins, FileDown, KeyRound, Send, Webhook, Zap, type LucideIcon } from "lucide-react";

import { Link } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";

import { PORTAL_PATHS } from "../auth/constants";
import type { PortalApiKey } from "../api-keys/types";

export interface StartProgress {
  keys: PortalApiKey[];
  apiCalls: number;
  balance: number;
}

type Step = { key: string; href: string; icon: LucideIcon; done: boolean };

/**
 * Onboarding checklist from sign-up to live jobs. Each step ticks itself off
 * from real data (keys, recorded API calls, balance), so the account always
 * sees what is left to do.
 */
export async function GettingStarted({ progress }: { progress: StartProgress }) {
  const t = await getTranslations("Portal.app");
  const { keys, apiCalls, balance } = progress;
  const steps: Step[] = [
    { key: "testKey", href: PORTAL_PATHS.apiKeys, icon: KeyRound, done: keys.some((k) => k.mode === "test") },
    { key: "firstCall", href: PORTAL_PATHS.apiKeys, icon: Send, done: apiCalls > 0 },
    { key: "credits", href: PORTAL_PATHS.billing, icon: Coins, done: balance > 0 },
    { key: "liveKey", href: PORTAL_PATHS.apiKeys, icon: Zap, done: keys.some((k) => k.mode === "live" && k.active) },
    { key: "webhook", href: PORTAL_PATHS.apiKeys, icon: Webhook, done: keys.some((k) => Boolean(k.webhookUrl)) },
  ];
  const done = steps.filter((s) => s.done).length;
  // Fully set up: nothing left to point at.
  if (done === steps.length) return null;

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{t("startTitle")}</h2>
          <p className="mt-1 text-sm text-fg-muted">{t("startLead")}</p>
        </div>
        <span className="rounded-full border border-line px-3 py-1 text-xs font-medium text-fg-muted tabular-nums">
          {t("startProgress", { done, total: steps.length })}
        </span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ol className="mt-5 grid gap-3 md:grid-cols-2">
        {steps.map(({ key, href, icon: Icon, done: isDone }, index) => (
          <li key={key}>
            <Link
              href={href}
              className={cn(
                "flex h-full gap-3 rounded-xl border p-4 transition-colors hover:border-line-strong",
                isDone ? "border-line bg-surface-2" : "border-line bg-bg-raised",
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                  isDone ? "bg-success-soft text-emerald-700 dark:text-emerald-400" : "border border-brand-line bg-brand-soft text-brand",
                )}
              >
                {isDone ? <Check className="size-4" aria-label={t("startDone")} /> : index + 1}
              </span>
              <span>
                <span className={cn("flex items-center gap-1.5 font-medium", isDone && "text-fg-muted line-through decoration-fg-subtle")}>
                  <Icon className="size-4 text-fg-subtle" aria-hidden />
                  {t(`start.${key}.title`)}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-fg-muted">{t(`start.${key}.body`)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {/* A file download from a route handler, not a page. */}
      <a href="/api/portal/api-guide" download className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
        <FileDown className="size-4" aria-hidden />
        {t("start.guide.title")}
      </a>
    </Card>
  );
}
