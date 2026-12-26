"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";

import { Link, useRouter } from "@/features/portal/navigation";
import { Button } from "@/features/forms/ui";
import { Field, Input } from "@/features/forms/ui";

import { PORTAL_PATHS } from "../auth/constants";
import { resolvePostLoginDestination } from "../auth/post-login";
import { FormAlert, PasswordInput, useErrorText } from "./form-bits";

// useSearchParams() needs a Suspense boundary for static rendering.
export function LoginForm() {
  return (
    <Suspense>
      <LoginFormInner />
    </Suspense>
  );
}

function LoginFormInner() {
  const t = useTranslations("Portal");
  const errorText = useErrorText();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const notice = searchParams.get("notice");
  let shownNotice = "";
  if (notice === "registered") shownNotice = t("login.accountCreated");
  else if (notice === "password-reset") shownNotice = t("login.passwordReset");
  else if (notice === "password-changed") shownNotice = t("login.passwordChanged");
  const shownError = error || (searchParams.get("session") === "expired" ? t("login.sessionExpired") : "");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setPending(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await signIn("credentials", {
        email: String(form.get("email") ?? "").trim(),
        password: String(form.get("password") ?? ""),
        redirect: false,
      });
      if (!result || result.error) {
        const code = result && result.error ? result.error : "generic";
        setError(code === "CredentialsSignin" ? errorText("invalidCredentials") : errorText(code));
        setPending(false);
        return;
      }
      router.replace(resolvePostLoginDestination(searchParams.get("next")));
      router.refresh();
    } catch {
      setError(errorText("generic"));
      setPending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {shownNotice && !shownError && <FormAlert tone="success">{shownNotice}</FormAlert>}
      {shownError && <FormAlert tone="error">{shownError}</FormAlert>}
      <Field id="portal-login-email" label={t("email")}>
        <Input id="portal-login-email" name="email" type="email" autoComplete="email" required maxLength={255} />
      </Field>
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor="portal-login-password" className="text-sm font-medium text-fg">
            {t("password")}
          </label>
          <Link href={PORTAL_PATHS.forgotPassword} className="text-sm text-fg-muted hover:text-fg">
            {t("login.forgot")}
          </Link>
        </div>
        <PasswordInput id="portal-login-password" name="password" autoComplete="current-password" required />
      </div>
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        {t("login.submit")}
      </Button>
    </form>
  );
}
