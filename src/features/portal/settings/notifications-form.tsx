"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";

import { FormAlert, useErrorText } from "../components/form-bits";
import { saveNotificationsAction } from "./actions";
import type { NotificationOption } from "./types";

export function NotificationsForm({ options, email }: { options: NotificationOption[]; email: string }) {
  const t = useTranslations("Portal.settings.notifications");
  const errorText = useErrorText();
  const [choices, setChoices] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(options.map((o) => [o.type, o.email])),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const text = (type: string, part: "label" | "hint", fallback: string): string => {
    const key = `types.${type}.${part}`;
    if (t.has(key as Parameters<typeof t>[0])) return t(key as Parameters<typeof t>[0]);
    return fallback;
  };

  const save = async () => {
    setBusy(true);
    setError(null);
    setSaved(false);
    const result = await saveNotificationsAction(choices);
    setBusy(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setSaved(true);
  };

  return (
    <Card className="space-y-5 p-6">
      <div className="flex items-start gap-3">
        <Mail className="mt-0.5 size-5 shrink-0 text-fg-subtle" aria-hidden />
        <div>
          <h2 className="font-semibold">{t("title")}</h2>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t("lead", { email })}</p>
        </div>
      </div>
      {options.length === 0 ? (
        <p className="text-sm text-fg-muted">{t("none")}</p>
      ) : (
        <ul className="divide-y divide-line rounded-[var(--radius-control)] border border-line">
          {options.map((o) => {
            const on = choices[o.type] === true;
            return (
              <li key={o.type}>
                <label className="flex cursor-pointer items-start justify-between gap-4 px-4 py-3.5">
                  <span>
                    <span className="block text-sm font-medium">{text(o.type, "label", o.label)}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-fg-muted">
                      {text(o.type, "hint", "")}
                    </span>
                  </span>
                  <span className="relative mt-0.5 inline-flex shrink-0">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={on}
                      onChange={(e) => {
                        setSaved(false);
                        setChoices((c) => ({ ...c, [o.type]: e.target.checked }));
                      }}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "h-6 w-11 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand",
                        on ? "bg-brand" : "bg-surface-2",
                      )}
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-0.5 size-5 rounded-full bg-white transition-all",
                        on ? "start-[22px]" : "start-0.5",
                      )}
                    />
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs leading-relaxed text-fg-subtle">{t("webhookHint")}</p>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {saved && <FormAlert tone="success">{t("saved")}</FormAlert>}
      {options.length > 0 && (
        <div className="flex justify-end">
          <Button loading={busy} onClick={() => void save()}>
            {t("save")}
          </Button>
        </div>
      )}
    </Card>
  );
}
