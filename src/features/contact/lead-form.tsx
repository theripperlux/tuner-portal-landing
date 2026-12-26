"use client";

import { CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";

import { Link } from "@/i18n/routing";
import { cn } from "@/features/forms/ui";
import { isActionErrorCode } from "@/lib/action-result";
import { Button } from "@/features/forms/ui";
import { Field, Honeypot, Input, Textarea } from "@/features/forms/ui";

import { submitLeadAction } from "./lead.action";
import { Turnstile, turnstileEnabled } from "./turnstile";
import { LEAD_TOPICS, leadSchema, type LeadTopic } from "./lead.schema";

type FieldName = "name" | "email" | "company" | "phone" | "message";
type Errors = Partial<Record<FieldName | "topic", string>>;

const EMPTY = { name: "", email: "", company: "", phone: "", message: "" };

interface Props {
  initialTopic?: LeadTopic;
  /** Dialog layout: fewer columns. */
  compact?: boolean;
}

export function LeadForm({ initialTopic = "sales", compact = false }: Props) {
  const t = useTranslations("Contact");
  const tf = useTranslations("Form");
  const locale = useLocale();

  const [topic, setTopic] = useState<LeadTopic>(initialTopic);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [token, setToken] = useState("");
  const [tokenKey, setTokenKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (name: FieldName) => (value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const errorText = (key: string | undefined) =>
    key ? tf(`errors.${key}` as Parameters<typeof tf>[0]) : undefined;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");

    const parsed = leadSchema.safeParse({ ...values, topic });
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
      setFormError(tf("errors.verification"));
      return;
    }

    setSubmitting(true);
    const params = new URLSearchParams(window.location.search);
    const result = await submitLeadAction({
      input: parsed.data,
      turnstileToken: token,
      website: honeypot,
      startedAt,
      locale,
      sourcePage: window.location.pathname,
      utm: {
        source: params.get("utm_source") ?? "",
        medium: params.get("utm_medium") ?? "",
        campaign: params.get("utm_campaign") ?? "",
      },
    });
    setSubmitting(false);

    if (result.ok) {
      setSent(true);
      window.dispatchEvent(new CustomEvent("tp:event", { detail: { name: "lead_submit", topic } }));
      return;
    }
    // Tokens are single-use — get a fresh one for the retry.
    setToken("");
    setTokenKey((k) => k + 1);
    setFormError(isActionErrorCode(result.error) ? tf(`errors.${result.error}`) : result.error);
  };

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center py-8 text-center">
        <CheckCircle2 className="mb-4 size-12 text-success" aria-hidden />
        <h3 className="text-lg font-semibold">{t("successTitle")}</h3>
        <p className="mt-2 max-w-sm text-fg-muted">{t("successBody")}</p>
        <button
          type="button"
          className="mt-6 text-sm font-medium text-fg-muted underline-offset-4 hover:text-fg hover:underline"
          onClick={() => {
            setValues(EMPTY);
            setSent(false);
            setTokenKey((k) => k + 1);
          }}
        >
          {t("sendAnother")}
        </button>
      </div>
    );
  }

  const id = (name: string) => `lead-${name}`;
  const describedBy = (name: FieldName) => (errors[name] ? `${id(name)}-error` : undefined);

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t("topicLabel")}</legend>
        <div className="flex flex-wrap gap-2">
          {LEAD_TOPICS.map((value) => (
            <label
              key={value}
              className={cn(
                "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand",
                topic === value
                  ? "border-brand bg-brand-soft text-fg"
                  : "border-line-strong text-fg-muted hover:text-fg",
              )}
            >
              <input
                type="radio"
                name="topic"
                value={value}
                checked={topic === value}
                onChange={() => setTopic(value)}
                className="sr-only"
              />
              {t(`topic.${value}`)}
            </label>
          ))}
        </div>
      </fieldset>

      {topic === "customer-support" && (
        <p className="rounded-lg border border-line bg-surface p-3 text-sm text-fg-muted">{t("customerBody")}</p>
      )}

      <div className={cn("grid gap-5", !compact && "sm:grid-cols-2")}>
        <Field id={id("name")} label={t("nameLabel")} error={errorText(errors.name)}>
          <Input
            id={id("name")}
            autoComplete="name"
            value={values.name}
            onChange={(e) => set("name")(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy("name")}
            maxLength={120}
            required
          />
        </Field>
        <Field id={id("email")} label={t("emailLabel")} error={errorText(errors.email)}>
          <Input
            id={id("email")}
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set("email")(e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy("email")}
            maxLength={160}
            required
          />
        </Field>
        <Field id={id("company")} label={t("companyLabel")} optional={tf("optional")} error={errorText(errors.company)}>
          <Input
            id={id("company")}
            autoComplete="organization"
            value={values.company}
            onChange={(e) => set("company")(e.target.value)}
            aria-invalid={Boolean(errors.company)}
            maxLength={160}
          />
        </Field>
        <Field id={id("phone")} label={t("phoneLabel")} optional={tf("optional")} error={errorText(errors.phone)}>
          <Input
            id={id("phone")}
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => set("phone")(e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy("phone")}
            maxLength={40}
          />
        </Field>
      </div>

      <Field id={id("message")} label={t("messageLabel")} error={errorText(errors.message)}>
        <Textarea
          id={id("message")}
          value={values.message}
          placeholder={t("messagePlaceholder")}
          onChange={(e) => set("message")(e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy("message")}
          maxLength={3000}
          required
        />
      </Field>

      <Honeypot value={honeypot} onChange={setHoneypot} />
      <Turnstile action="contact" onToken={setToken} resetKey={tokenKey} />

      {formError && (
        <p role="alert" className="rounded-lg border border-brand-line bg-brand-soft p-3 text-sm">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" loading={submitting} className="w-full">
        {t("submit")}
      </Button>

      <p className="text-center text-xs text-fg-subtle">
        {t.rich("privacyNote", {
          link: (chunks) => (
            <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </form>
  );
}
