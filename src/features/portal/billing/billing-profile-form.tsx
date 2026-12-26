"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { Field, Input } from "@/features/forms/ui";
import { useRouter } from "@/features/portal/navigation";

import { PORTAL_PATHS } from "../auth/constants";
import type { CountryOption } from "../auth/countries";
import { FormAlert, selectClass, useErrorText } from "../components/form-bits";
import { saveBillingProfileAction } from "./actions";
import {
  BILLING_PROFILE_FIELDS,
  MAX_PROFILE_FIELD_LENGTH,
  REQUIRED_PROFILE_FIELDS,
  type BillingProfile,
  type BillingProfileField,
  type BillingProfileInput,
} from "./types";

function toInput(profile: BillingProfile): BillingProfileInput {
  const out = {} as BillingProfileInput;
  for (const field of BILLING_PROFILE_FIELDS) out[field] = profile[field];
  return out;
}

/** The company details printed on invoices; required before buying credits. */
/** Country names come from the server so SSR and the browser render the same text. */
export function BillingProfileForm({
  initial,
  returnToShop,
  countries,
}: {
  initial: BillingProfile;
  returnToShop: boolean;
  countries: CountryOption[];
}) {
  const t = useTranslations("Portal.billing.profile");
  const router = useRouter();
  const errorText = useErrorText();

  const [values, setValues] = useState<BillingProfileInput>(() => toInput(initial));
  const [vatVerified, setVatVerified] = useState(initial.vatVerified);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const bind = (field: BillingProfileField) => ({
    id: `billing-${field}`,
    value: values[field],
    maxLength: MAX_PROFILE_FIELD_LENGTH,
    required: REQUIRED_PROFILE_FIELDS.includes(field),
    onChange: (e: { target: { value: string } }) => {
      setSaved(false);
      setValues((current) => ({ ...current, [field]: e.target.value }));
    },
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    const result = await saveBillingProfileAction(values);
    setBusy(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setValues(toInput(result.data));
    setVatVerified(result.data.vatVerified);
    if (returnToShop) {
      router.push(PORTAL_PATHS.billing);
      return;
    }
    setSaved(true);
    router.refresh();
  };

  const optional = t("optional");

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-8" noValidate={false}>
        <fieldset className="space-y-4">
          <legend className="mb-1 font-semibold">{t("company")}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="billing-companyName" label={t("companyName")} optional={optional}>
              <Input {...bind("companyName")} autoComplete="organization" />
            </Field>
            <Field id="billing-email" label={t("email")} hint={t("emailHint")}>
              <Input {...bind("email")} type="email" autoComplete="email" />
            </Field>
            <Field
              id="billing-vatNumber"
              label={t("vatNumber")}
              optional={optional}
              hint={
                vatVerified && values.vatNumber ? (
                  <span className="inline-flex items-center gap-1 text-success">
                    <CheckCircle2 className="size-3.5" aria-hidden />
                    {t("vatVerified")}
                  </span>
                ) : (
                  t("vatHint")
                )
              }
            >
              <Input {...bind("vatNumber")} />
            </Field>
            <Field
              id="billing-registrationNumber"
              label={t("registrationNumber")}
              optional={optional}
              hint={t("registrationHint")}
            >
              <Input {...bind("registrationNumber")} maxLength={100} />
            </Field>
            <Field id="billing-phone" label={t("phone")} optional={optional}>
              <Input {...bind("phone")} type="tel" autoComplete="tel" />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-1 font-semibold">{t("addressTitle")}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field id="billing-address" label={t("address")}>
                <Input {...bind("address")} autoComplete="address-line1" />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id="billing-addressLine2" label={t("addressLine2")} optional={optional}>
                <Input {...bind("addressLine2")} autoComplete="address-line2" />
              </Field>
            </div>
            <Field id="billing-zip" label={t("zip")}>
              <Input {...bind("zip")} autoComplete="postal-code" />
            </Field>
            <Field id="billing-city" label={t("city")}>
              <Input {...bind("city")} autoComplete="address-level2" />
            </Field>
            <Field id="billing-state" label={t("state")} optional={optional}>
              <Input {...bind("state")} autoComplete="address-level1" />
            </Field>
            <Field id="billing-country" label={t("country")}>
              <select
                {...bind("country")}
                autoComplete="country"
                className={cn(selectClass, values.country === "" && "text-fg-subtle")}
              >
                <option value="" disabled>
                  {t("countryPlaceholder")}
                </option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-1 font-semibold">
            {t("contactTitle")} <span className="text-xs font-normal text-fg-subtle">{optional}</span>
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="billing-firstName" label={t("firstName")}>
              <Input {...bind("firstName")} autoComplete="given-name" />
            </Field>
            <Field id="billing-lastName" label={t("lastName")}>
              <Input {...bind("lastName")} autoComplete="family-name" />
            </Field>
          </div>
        </fieldset>

        {error && <FormAlert tone="error">{error}</FormAlert>}
        {saved && <FormAlert tone="success">{t("saved")}</FormAlert>}
        <div className="flex justify-end">
          <Button type="submit" loading={busy}>
            {returnToShop ? t("saveAndContinue") : t("save")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
