"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";

import { FormAlert, useErrorText } from "../components/form-bits";
import { setJobForwardingAction } from "./actions";

/** "Send to our tuning team" on a kept job, "Take back" on a forwarded one. */
export function ForwardingButton({ fileServiceId, forward }: { fileServiceId: string; forward: boolean }) {
  const t = useTranslations("Portal.fileServices");
  const errorText = useErrorText();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setError(null);
    const result = await setJobForwardingAction(fileServiceId, forward);
    setBusy(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-2">
      <p className="text-xs leading-relaxed text-fg-muted">{forward ? t("forwardHint") : t("takeBackHint")}</p>
      <Button type="button" variant={forward ? "primary" : "secondary"} loading={busy} onClick={run} className="w-full">
        {forward ? t("forward") : t("takeBack")}
      </Button>
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </div>
  );
}
