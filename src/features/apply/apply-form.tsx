"use client";

import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";

import { cn } from "@/features/forms/ui";
import { isActionErrorCode } from "@/lib/action-result";
import { Link } from "@/i18n/routing";
import { suggestDomains } from "@/lib/domain";
import { Button, ButtonLink } from "@/features/forms/ui";
import { Field, Honeypot, Input, Textarea } from "@/features/forms/ui";
import { Turnstile, turnstileEnabled } from "@/features/contact/turnstile";

import { submitApplicationAction } from "./apply.action";
import { APPLY_STEPS, applySchema, type ApplyInput } from "./apply.schema";

type FieldName = keyof ApplyInput;
type Errors = Partial<Record<FieldName, string>>;

const EMPTY: Required<ApplyInput> = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  companyName: "",
  adminDomain: "",
  customerDomain: "",
  message: "",
};

function issuesToErrors(issues: { path: PropertyKey[]; message: string }[], only?: readonly FieldName[]): Errors {
  const errors: Errors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key !== "string") continue;
    const field = key as FieldName;
    if (only && !only.includes(field)) continue;
    if (!(field in errors)) errors[field] = issue.message;
  }
  return errors;
}

/** The domains step — optional (no domain = the account starts on this site). */
const DOMAIN_STEP = 2;

export function ApplyForm() {
  const t = useTranslations("Apply");
  const tf = useTranslations("Form");

  const [step, setStep] = useState(0);
  const [values, setValues] = useState(EMPTY);
  const [baseDomain, setBaseDomain] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [token, setToken] = useState("");
  const [tokenKey, setTokenKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const total = APPLY_STEPS.length;
  const stepLabels = [t("stepYou"), t("stepCompany"), t("stepDomains")];

  const set = (name: FieldName) => (value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const onBaseDomain = (value: string) => {
    setBaseDomain(value);
    const suggestion = suggestDomains(value);
    if (suggestion) {
      setValues((v) => ({ ...v, adminDomain: suggestion.admin, customerDomain: suggestion.portal }));
      setErrors((e) => ({ ...e, adminDomain: undefined, customerDomain: undefined }));
    }
  };

  const errorText = (key: string | undefined) =>
    key ? tf(`errors.${key}` as Parameters<typeof tf>[0]) : undefined;

  const validateStep = (index: number): boolean => {
    const result = applySchema.safeParse(values);
    if (result.success) return true;
    const stepFields = APPLY_STEPS[index] ?? [];
    const stepErrors = issuesToErrors(result.error.issues, stepFields);
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");

    if (step < total - 1) {
      if (validateStep(step)) setStep(step + 1);
      return;
    }

    const result = applySchema.safeParse(values);
    if (!result.success) {
      setErrors(issuesToErrors(result.error.issues));
      const firstBad = APPLY_STEPS.findIndex((fields) =>
        fields.some((f) => result.error.issues.some((i) => i.path[0] === f)),
      );
      if (firstBad >= 0) setStep(firstBad);
      return;
    }
    if (turnstileEnabled && !token) {
      setFormError(tf("errors.verification"));
      return;
    }

    setSubmitting(true);
    const response = await submitApplicationAction({
      input: values,
      turnstileToken: token,
      website: honeypot,
      startedAt,
    });
    setSubmitting(false);

    if (response.ok) {
      setDone(true);
      window.dispatchEvent(new CustomEvent("tp:event", { detail: { name: "apply_submit" } }));
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setToken("");
    setTokenKey((k) => k + 1);
    setFormError(isActionErrorCode(response.error) ? tf(`errors.${response.error}`) : response.error);
  };

  if (done) {
    return (
      <div role="status" className="flex flex-col items-center py-10 text-center">
        <CheckCircle2 className="mb-5 size-14 text-success" aria-hidden />
        <h2 className="text-2xl font-semibold">{t("successTitle")}</h2>
        <p className="mt-3 max-w-md leading-relaxed text-fg-muted">
          {t("successBody", { name: values.firstName.trim(), email: values.email.trim() })}
        </p>
        <ButtonLink href="/" variant="secondary" className="mt-8">
          {t("successHome")}
        </ButtonLink>
      </div>
    );
  }

  const input = (name: FieldName, props: Partial<React.ComponentProps<"input">> = {}) => ({
    id: `apply-${name}`,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(name)(e.target.value),
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `apply-${name}-error` : undefined,
    ...props,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="relative">
      <ol className="mb-8 grid grid-cols-3 gap-2" aria-label={t("stepCounter", { current: step + 1, total })}>
        {stepLabels.map((label, index) => (
          <li key={label} aria-current={index === step ? "step" : undefined}>
            <div className={cn("h-1 rounded-full", index <= step ? "bg-brand" : "bg-line")} />
            <p className={cn("mt-2 text-xs font-medium sm:text-sm", index === step ? "text-fg" : "text-fg-subtle")}>
              {label}
              {index === DOMAIN_STEP && <span className="font-normal text-fg-subtle"> · {tf("optional")}</span>}
            </p>
          </li>
        ))}
      </ol>

      <div className="space-y-5">
        {step === 0 && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="apply-firstName" label={tf("firstName")} error={errorText(errors.firstName)}>
                <Input {...input("firstName", { autoComplete: "given-name", maxLength: 80, autoFocus: true })} />
              </Field>
              <Field id="apply-lastName" label={tf("lastName")} error={errorText(errors.lastName)}>
                <Input {...input("lastName", { autoComplete: "family-name", maxLength: 80 })} />
              </Field>
            </div>
            <Field id="apply-email" label={tf("email")} error={errorText(errors.email)}>
              <Input {...input("email", { type: "email", autoComplete: "email", maxLength: 160 })} />
            </Field>
            <Field id="apply-phone" label={tf("phone")} hint={tf("phoneHint")} error={errorText(errors.phone)}>
              <Input {...input("phone", { type: "tel", autoComplete: "tel", maxLength: 40 })} />
            </Field>
          </>
        )}

        {step === 1 && (
          <Field id="apply-companyName" label={tf("companyName")} error={errorText(errors.companyName)}>
            <Input {...input("companyName", { autoComplete: "organization", maxLength: 160, autoFocus: true })} />
          </Field>
        )}

        {step === DOMAIN_STEP && (
          <>
            <div className="flex items-start gap-3 rounded-xl border border-brand-line bg-brand-soft px-4 py-3">
              <span className="mt-0.5 shrink-0 rounded-full border border-brand-line px-2 py-0.5 text-xs font-semibold text-brand">
                {tf("optional")}
              </span>
              <p className="text-sm leading-relaxed text-fg">{t("domainOptional")}</p>
            </div>
            <p className="text-sm leading-relaxed text-fg-muted">{t("domainIntro")}</p>
            <Field id="apply-base-domain" label={t("domainLabel")} hint={t("domainHelp")} optional={tf("optional")}>
              <Input
                id="apply-base-domain"
                dir="ltr"
                inputMode="url"
                autoComplete="url"
                placeholder={t("domainPlaceholder")}
                value={baseDomain}
                onChange={(e) => onBaseDomain(e.target.value)}
                autoFocus
              />
            </Field>
            <p className="-mb-2 flex flex-wrap justify-between gap-2 text-xs text-fg-subtle">
              {t("suggestionNote")}
              <Link href="/setup-guide" target="_blank" className="font-medium text-fg-muted underline-offset-2 hover:text-fg hover:underline">
                {t("domainGuideLink")}
              </Link>
            </p>
            <div className="grid gap-5 rounded-xl border border-line bg-surface/50 p-4 sm:grid-cols-2">
              <Field
                id="apply-customerDomain"
                label={t("customerDomainLabel")}
                hint={t("customerDomainHint")}
                optional={tf("optional")}
                error={errorText(errors.customerDomain)}
              >
                <Input {...input("customerDomain", { dir: "ltr", inputMode: "url", placeholder: "portal.yourcompany.com" })} />
              </Field>
              <Field
                id="apply-adminDomain"
                label={t("adminDomainLabel")}
                hint={t("adminDomainHint")}
                optional={tf("optional")}
                error={errorText(errors.adminDomain)}
              >
                <Input {...input("adminDomain", { dir: "ltr", inputMode: "url", placeholder: "admin.yourcompany.com" })} />
              </Field>
            </div>
            <Field id="apply-message" label={t("messageLabel")} optional={tf("optional")} error={errorText(errors.message)}>
              <Textarea
                id="apply-message"
                value={values.message}
                placeholder={t("messagePlaceholder")}
                onChange={(e) => set("message")(e.target.value)}
                maxLength={2000}
                className="min-h-24"
              />
            </Field>
            <Turnstile action="apply" onToken={setToken} resetKey={tokenKey} />
          </>
        )}
      </div>

      <Honeypot value={honeypot} onChange={setHoneypot} />

      {formError && (
        <p role="alert" className="mt-5 rounded-lg border border-brand-line bg-brand-soft p-3 text-sm">
          {formError}
        </p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}>
            {t("back")}
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" size="lg" loading={submitting}>
          {step < total - 1 ? t("next") : t("submit")}
        </Button>
      </div>

      {step === total - 1 && (
        <p className="mt-5 text-xs text-fg-subtle">
          {t.rich("privacyNote", {
            link: (chunks) => (
              <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">
                {chunks}
              </Link>
            ),
          })}
        </p>
      )}
    </form>
  );
}
