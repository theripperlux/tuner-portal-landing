"use client";

import { useState, type FormEvent } from "react";
import { BellRing } from "lucide-react";
import { useTranslations } from "next-intl";

import { Card } from "@/features/app-ui/card";
import { Button, Field, Input } from "@/features/forms/ui";

import { FormAlert, useErrorText } from "../components/form-bits";
import { setLowCreditThresholdAction } from "./actions";

/** Warn by email (and `credits.low` webhook) when the balance drops below a level. */
export function LowCreditForm({ initial }: { initial: number }) {
  const t = useTranslations("Portal.settings.lowCredit");
  const errorText = useErrorText();
  const [value, setValue] = useState(initial > 0 ? String(initial) : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<number | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(null);
    const result = await setLowCreditThresholdAction(value.trim() === "" ? 0 : Number(value));
    setBusy(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setSaved(result.data);
  };

  return (
    <Card className="space-y-4 p-6">
      <div className="flex items-start gap-3">
        <BellRing className="mt-0.5 size-5 shrink-0 text-fg-subtle" aria-hidden />
        <div>
          <h2 className="font-semibold">{t("title")}</h2>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
        </div>
      </div>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
        <div className="w-48">
          <Field id="low-credit" label={t("label")}>
            <Input
              id="low-credit"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </Field>
        </div>
        <Button type="submit" loading={busy}>
          {t("save")}
        </Button>
      </form>
      <p className="text-xs leading-relaxed text-fg-subtle">{t("hint")}</p>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {saved !== null && <FormAlert tone="success">{saved > 0 ? t("savedOn", { amount: saved }) : t("savedOff")}</FormAlert>}
    </Card>
  );
}
