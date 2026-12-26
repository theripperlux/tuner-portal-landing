"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";

import { Card } from "@/features/app-ui/card";

import { FormAlert, useErrorText } from "../components/form-bits";
import { setForwardingDefaultAction } from "./actions";

/**
 * Whether new jobs go to the platform's tuning team by default. Each API
 * request can override it with `managed: true|false`.
 */
export function ForwardingForm({ initial }: { initial: boolean }) {
  const t = useTranslations("Portal.settings.forwarding");
  const errorText = useErrorText();
  const [enabled, setEnabled] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const toggle = async () => {
    if (busy) return;
    const next = !enabled;
    setBusy(true);
    setError(null);
    setSaved(false);
    const result = await setForwardingDefaultAction(next);
    setBusy(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setEnabled(result.data);
    setSaved(true);
  };

  return (
    <Card className="space-y-4 p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Send className="mt-0.5 size-5 shrink-0 text-fg-subtle" aria-hidden />
          <div>
            <h2 className="font-semibold">{t("title")}</h2>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">{enabled ? t("onLead") : t("offLead")}</p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label={t("title")}
          disabled={busy}
          onClick={toggle}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
            enabled ? "bg-brand" : "bg-line-strong"
          }`}
        >
          <span
            className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${enabled ? "start-6" : "start-1"}`}
          />
        </button>
      </div>
      <p className="text-xs leading-relaxed text-fg-subtle">{t("perJob")}</p>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {saved && <FormAlert tone="success">{t("saved")}</FormAlert>}
    </Card>
  );
}
