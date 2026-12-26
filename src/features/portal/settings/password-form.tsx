"use client";

import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { signOut } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { Field } from "@/features/forms/ui";

import { PORTAL_PATHS } from "../auth/constants";
import { FormAlert, PasswordInput, useErrorText } from "../components/form-bits";
import { changePasswordAction } from "./actions";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "./types";

export function PasswordForm() {
  const t = useTranslations("Portal.settings.password");
  const locale = useLocale();
  const errorText = useErrorText();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    if (next.length < MIN_PASSWORD_LENGTH) return setError(errorText("passwordShort"));
    if (next !== confirm) return setError(errorText("passwordsDiffer"));
    setBusy(true);
    const result = await changePasswordAction({ current, next });
    if (!result.ok) {
      setBusy(false);
      setError(errorText(result.error));
      return;
    }
    // The backend ended every session; sign in again with the new password.
    await signOut({ callbackUrl: `/${locale}${PORTAL_PATHS.login}?notice=password-changed` });
  };

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-0.5 size-5 shrink-0 text-fg-subtle" aria-hidden />
          <div>
            <h2 className="font-semibold">{t("title")}</h2>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="pw-current" label={t("current")}>
            <PasswordInput
              id="pw-current"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              autoComplete="current-password"
              maxLength={MAX_PASSWORD_LENGTH}
              required
            />
          </Field>
          <Field id="pw-new" label={t("new")}>
            <PasswordInput
              id="pw-new"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={MAX_PASSWORD_LENGTH}
              required
            />
          </Field>
          <Field id="pw-confirm" label={t("confirm")}>
            <PasswordInput
              id="pw-confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              maxLength={MAX_PASSWORD_LENGTH}
              required
            />
          </Field>
        </div>
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <div className="flex justify-end">
          <Button type="submit" loading={busy} disabled={!current || !next || !confirm}>
            {t("submit")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
