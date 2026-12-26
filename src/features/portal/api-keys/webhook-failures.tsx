"use client";

import { useState, useTransition } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { useRouter } from "@/features/portal/navigation";

import { FormAlert, useErrorText } from "../components/form-bits";
import { resolveWebhookAction, retryWebhookAction } from "./actions";
import type { PortalWebhookFailure } from "./types";

/** Webhooks that failed every retry. Retry re-sends the same event (same id). */
export function WebhookFailures({
  failures,
  keyLabels,
}: {
  failures: PortalWebhookFailure[];
  keyLabels: Record<string, string>;
}) {
  const t = useTranslations("Portal.apiKeys.failures");
  const format = useFormatter();
  const router = useRouter();
  const errorText = useErrorText();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [, startRefresh] = useTransition();

  const act = async (id: string, kind: "retry" | "resolve") => {
    setBusyId(`${kind}:${id}`);
    setError(null);
    setNotice(null);
    const result = kind === "retry" ? await retryWebhookAction(id) : await resolveWebhookAction(id);
    setBusyId(null);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    // A retried row stays listed until the new attempt succeeds.
    if (kind === "retry") setNotice(t("retried"));
    startRefresh(() => router.refresh());
  };

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">{t("title")}</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
      </div>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {notice && <FormAlert tone="success">{notice}</FormAlert>}
      {failures.length === 0 ? (
        <Card className="p-6 text-sm text-fg-muted">{t("empty")}</Card>
      ) : (
        <div className="space-y-3">
          {failures.map((f) => {
            const keyLabel = keyLabels[f.credentialId];
            return (
              <Card key={f.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1 text-sm">
                    <p className="font-mono text-xs font-semibold">{f.event}</p>
                    <p className="truncate text-fg-muted" title={f.targetUrl}>
                      {f.targetUrl}
                    </p>
                    <p className="text-fg-muted">
                      {f.responseStatus !== null ? `HTTP ${f.responseStatus} · ` : ""}
                      {f.errorMessage}
                    </p>
                    <p className="text-xs text-fg-subtle">
                      {[
                        keyLabel ? t("key", { label: keyLabel }) : null,
                        t("attempts", { count: f.attempts }),
                        f.failedAt
                          ? t("failedAt", {
                              date: format.dateTime(new Date(f.failedAt), {
                                dateStyle: "medium",
                                timeStyle: "short",
                              }),
                            })
                          : null,
                        f.lastRetryAt
                          ? t("lastRetry", {
                              date: format.dateTime(new Date(f.lastRetryAt), {
                                dateStyle: "medium",
                                timeStyle: "short",
                              }),
                            })
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      className="h-9 px-3"
                      loading={busyId === `retry:${f.id}`}
                      disabled={busyId !== null}
                      onClick={() => void act(f.id, "retry")}
                    >
                      {busyId !== `retry:${f.id}` && <RotateCcw className="size-4" aria-hidden />}
                      {t("retry")}
                    </Button>
                    <Button
                      variant="secondary"
                      className="h-9 px-3"
                      loading={busyId === `resolve:${f.id}`}
                      disabled={busyId !== null}
                      onClick={() => void act(f.id, "resolve")}
                    >
                      {busyId !== `resolve:${f.id}` && <Check className="size-4" aria-hidden />}
                      {t("resolve")}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
