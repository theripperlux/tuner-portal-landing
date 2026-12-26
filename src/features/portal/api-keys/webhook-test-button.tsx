"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/features/forms/ui";

import { useErrorText } from "../components/form-bits";
import { testWebhookAction, type WebhookTestOutcome } from "./actions";

/** "Send test event": one signed delivery now, with the result shown inline. */
export function WebhookTestButton({ keyId }: { keyId: string }) {
  const t = useTranslations("Portal.apiKeys");
  const errorText = useErrorText();
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<WebhookTestOutcome | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setError(null);
    setOutcome(null);
    const result = await testWebhookAction(keyId);
    setBusy(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setOutcome(result.data);
  };

  let message: string | null = error;
  if (outcome) {
    message = outcome.ok
      ? t("testWebhookOk", { status: outcome.status ?? 0, ms: outcome.durationMs })
      : t("testWebhookFailed", { reason: outcome.error ?? "" });
  }
  const good = outcome !== null && outcome.ok;

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      <button
        type="button"
        onClick={() => void run()}
        disabled={busy}
        className="shrink-0 text-xs font-medium text-fg-muted underline-offset-2 hover:text-fg hover:underline disabled:opacity-60"
      >
        {busy ? t("testWebhookSending") : t("testWebhook")}
      </button>
      {message && (
        <span
          role="status"
          className={cn("text-xs", good ? "text-emerald-700 dark:text-emerald-400" : "text-brand")}
        >
          {message}
        </span>
      )}
    </span>
  );
}
