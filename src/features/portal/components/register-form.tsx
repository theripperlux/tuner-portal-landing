"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/features/portal/navigation";
import { cn } from "@/features/forms/ui";
import { Button } from "@/features/forms/ui";
import { Field, Honeypot, Input } from "@/features/forms/ui";
import { Turnstile, turnstileEnabled } from "@/features/contact/turnstile";

import { registerAction } from "../auth/auth.actions";
import { registerSchema, type RegisterInput } from "../auth/auth.schema";
import { PORTAL_PATHS } from "../auth/constants";
import type { CountryOption } from "../auth/countries";
import { FormAlert, PasswordInput, useErrorText } from "./form-bits";

type FieldName = keyof RegisterInput;
type Errors = Partial<Record<FieldName, string>>;

const EMPTY: RegisterInput = {
  companyName: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  country: "",
  password: "",
  confirmPassword: "",
};

const selectClass =
  "h-11 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3.5 text-[15px] text-fg transition-colors focus:border-brand focus:outline-none aria-[invalid=true]:border-brand";

/** Country names come from the server so SSR and the browser render the same text. */
export function RegisterForm({ countries }: { countries: CountryOption[] }) {
  const t = useTranslations("Portal");
  const errorText = useErrorText();
  const router = useRouter();

  const [values, setValues] = useState<RegisterInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [token, setToken] = useState("");
  const [tokenKey, setTokenKey] = useState(0);
  const [pending, setPending] = useState(false);

  const bind = (name: FieldName) => ({
    id: `portal-register-${name}`,
    name,
    value: values[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = e.target.value;
      setValues((v) => ({ ...v, [name]: value }));
      if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `portal-register-${name}-error` : undefined,
  });
  const fieldError = (name: FieldName) => (errors[name] ? errorText(errors[name]) : undefined);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");

    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !(key in next)) next[key as FieldName] = issue.message;
      }
      setErrors(next);
      return;
    }
    if (turnstileEnabled && !token) {
      setFormError(errorText("verification"));
      return;
    }

    setPending(true);
    const result = await registerAction({ input: values, turnstileToken: token, website: honeypot, startedAt });
    if (!result.ok) {
      setPending(false);
      setToken("");
      setTokenKey((k) => k + 1);
      setFormError(errorText(result.error));
      return;
    }
    if (!result.data.created) {
      router.replace(`${PORTAL_PATHS.login}?notice=registered`);
      return;
    }

    // The account exists now — sign straight in. If that fails, the account
    // is still there, so send the visitor to the sign-in page.
    const signedIn = await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    }).catch(() => null);
    if (signedIn && !signedIn.error) {
      router.replace(PORTAL_PATHS.dashboard);
      router.refresh();
      return;
    }
    router.replace(`${PORTAL_PATHS.login}?notice=registered`);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5">
      {formError && <FormAlert tone="error">{formError}</FormAlert>}

      <Field id="portal-register-companyName" label={t("register.companyName")} error={fieldError("companyName")}>
        <Input {...bind("companyName")} autoComplete="organization" maxLength={160} autoFocus />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="portal-register-firstName" label={t("register.firstName")} error={fieldError("firstName")}>
          <Input {...bind("firstName")} autoComplete="given-name" maxLength={80} />
        </Field>
        <Field id="portal-register-lastName" label={t("register.lastName")} error={fieldError("lastName")}>
          <Input {...bind("lastName")} autoComplete="family-name" maxLength={80} />
        </Field>
      </div>
      <Field id="portal-register-email" label={t("email")} error={fieldError("email")}>
        <Input {...bind("email")} type="email" autoComplete="email" maxLength={160} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="portal-register-phone"
          label={t("register.phone")}
          hint={t("register.phoneHint")}
          error={fieldError("phone")}
        >
          <Input {...bind("phone")} type="tel" autoComplete="tel" maxLength={40} />
        </Field>
        <Field id="portal-register-country" label={t("register.country")} error={fieldError("country")}>
          <select
            {...bind("country")}
            autoComplete="country"
            className={cn(selectClass, values.country === "" && "text-fg-subtle")}
          >
            <option value="" disabled>
              {t("register.countryPlaceholder")}
            </option>
            {countries.map((c) => (
              <option key={c.code} value={c.code} className="text-fg">
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="portal-register-password"
          label={t("register.password")}
          hint={t("register.passwordHint")}
          error={fieldError("password")}
        >
          <PasswordInput {...bind("password")} autoComplete="new-password" maxLength={128} />
        </Field>
        <Field
          id="portal-register-confirmPassword"
          label={t("register.confirmPassword")}
          error={fieldError("confirmPassword")}
        >
          <PasswordInput {...bind("confirmPassword")} autoComplete="new-password" maxLength={128} />
        </Field>
      </div>

      <Turnstile action="portal-register" onToken={setToken} resetKey={tokenKey} />
      <Honeypot value={honeypot} onChange={setHoneypot} />

      <Button type="submit" size="lg" className="w-full" loading={pending}>
        {t("register.submit")}
      </Button>
    </form>
  );
}
