"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/features/portal/navigation";
import { Button } from "@/features/forms/ui";
import { Field, Input } from "@/features/forms/ui";

import { forgotPasswordAction, resetPasswordAction } from "../auth/auth.actions";
import { MIN_PASSWORD_LENGTH } from "../auth/auth.schema";
import { PORTAL_PATHS } from "../auth/constants";
import { FormAlert, PasswordInput, useErrorText } from "./form-bits";

export function ForgotPasswordForm() {
  const t = useTranslations("Portal");
  const errorText = useErrorText();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const sendCode = async () => {
    setError("");
    setPending(true);
    const result = await forgotPasswordAction(email.trim());
    setPending(false);
    if (result.ok) setCodeSent(true);
    else setError(errorText(result.error === "invalid" ? "email" : result.error));
  };

  const onRequest = async (event: FormEvent) => {
    event.preventDefault();
    await sendCode();
  };

  const onReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const code = String(form.get("code") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirmPassword") ?? "");
    if (!/^\d{6}$/.test(code)) return setError(errorText("code"));
    if (password.length < MIN_PASSWORD_LENGTH) return setError(errorText("passwordShort"));
    if (password !== confirm) return setError(errorText("passwordsDiffer"));

    setPending(true);
    const result = await resetPasswordAction({ email: email.trim(), code, password });
    if (result.ok) {
      router.replace(`${PORTAL_PATHS.login}?notice=password-reset`);
      return;
    }
    setPending(false);
    setError(errorText(result.error));
  };

  if (!codeSent) {
    return (
      <form onSubmit={onRequest} className="space-y-5">
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <Field id="portal-forgot-email" label={t("email")}>
          <Input
            id="portal-forgot-email"
            type="email"
            autoComplete="email"
            required
            maxLength={255}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={pending}>
          {t("forgot.sendCode")}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={onReset} className="space-y-5">
      <FormAlert tone="info">{t("forgot.codeSent", { email: email.trim() })}</FormAlert>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <Field id="portal-reset-code" label={t("forgot.code")}>
        <Input
          id="portal-reset-code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
        />
      </Field>
      <Field id="portal-reset-password" label={t("forgot.newPassword")} hint={t("register.passwordHint")}>
        <PasswordInput id="portal-reset-password" name="password" autoComplete="new-password" required />
      </Field>
      <Field id="portal-reset-confirm" label={t("forgot.confirmPassword")}>
        <PasswordInput id="portal-reset-confirm" name="confirmPassword" autoComplete="new-password" required />
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        {t("forgot.submit")}
      </Button>
      <Button type="button" variant="ghost" className="w-full" onClick={sendCode} disabled={pending}>
        {t("forgot.resend")}
      </Button>
    </form>
  );
}
