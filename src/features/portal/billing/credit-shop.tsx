"use client";

import { useMemo, useState } from "react";
import { CreditCard, Minus, Plus, TriangleAlert } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { ButtonLink } from "@/features/app-ui/button-link";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";

import { PORTAL_PATHS } from "../auth/constants";
import { FormAlert, useErrorText } from "../components/form-bits";
import { checkoutAction } from "./actions";
import { MAX_QUANTITY, type CreditPackage, type PaymentMethod, type VatPreview } from "./types";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Package cards with quantities, a VAT-inclusive summary and the payment
 * method. Pay creates the order on the backend, then leaves for the
 * gateway's page; the gateway returns to /portal/billing/success|failed.
 */
export function CreditShop({
  packages,
  methods,
  vat,
}: {
  packages: CreditPackage[];
  methods: PaymentMethod[];
  vat: VatPreview;
}) {
  const t = useTranslations("Portal.billing.shop");
  const format = useFormatter();
  const errorText = useErrorText();

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [method, setMethod] = useState<PaymentMethod | null>(methods[0] ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currency = packages[0] ? packages[0].currency : "EUR";
  const money = (value: number) => format.number(value, { style: "currency", currency });

  const summary = useMemo(() => {
    let net = 0;
    let credits = 0;
    for (const pkg of packages) {
      const qty = quantities[pkg.id] ?? 0;
      net += pkg.price * qty;
      credits += pkg.credits * qty;
    }
    net = round2(net);
    const vatAmount = round2((net * vat.rate) / 100);
    return { net, credits, vatAmount, total: round2(net + vatAmount) };
  }, [packages, quantities, vat.rate]);

  const setQty = (id: string, next: number) => {
    setError(null);
    setQuantities((current) => ({ ...current, [id]: Math.min(MAX_QUANTITY, Math.max(0, next)) }));
  };

  const pay = async () => {
    if (!method || busy) return;
    const items = packages
      .filter((p) => (quantities[p.id] ?? 0) > 0)
      .map((p) => ({ packageId: p.id, quantity: quantities[p.id] ?? 0 }));
    if (items.length === 0) return;
    setBusy(true);
    setError(null);
    const result = await checkoutAction({ items, paymentType: method });
    if (!result.ok) {
      setBusy(false);
      setError(errorText(result.error));
      return;
    }
    // Stays "busy" while the browser leaves for the payment page.
    window.location.assign(result.data.checkoutUrl);
  };

  if (packages.length === 0) {
    return (
      <Card className="p-10 text-center">
        <p className="font-semibold">{t("noPackagesTitle")}</p>
        <p className="mt-1 text-sm text-fg-muted">{t("noPackagesBody")}</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="grid gap-4 sm:grid-cols-2">
        {packages.map((pkg) => {
          const qty = quantities[pkg.id] ?? 0;
          const discounted = pkg.listPrice > pkg.price;
          return (
            <Card key={pkg.id} className={cn("flex flex-col p-5", qty > 0 && "border-brand-line")}>
              <p className="font-semibold">{pkg.name}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight">
                {t("credits", { amount: format.number(pkg.credits) })}
              </p>
              {pkg.description && <p className="mt-2 text-sm leading-relaxed text-fg-muted">{pkg.description}</p>}
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-lg font-semibold">{money(pkg.price)}</span>
                {discounted && <span className="text-sm text-fg-subtle line-through">{money(pkg.listPrice)}</span>}
                <span className="text-xs text-fg-subtle">{t("net")}</span>
              </div>
              <div className="mt-auto flex items-center gap-2 pt-5">
                {qty === 0 ? (
                  <Button variant="secondary" className="w-full" onClick={() => setQty(pkg.id, 1)}>
                    <Plus className="size-4" aria-hidden />
                    {t("add")}
                  </Button>
                ) : (
                  <div className="flex w-full items-center justify-between rounded-[var(--radius-control)] border border-line-strong">
                    <button
                      type="button"
                      onClick={() => setQty(pkg.id, qty - 1)}
                      aria-label={t("less", { name: pkg.name })}
                      className="flex h-10 w-11 items-center justify-center text-fg-muted hover:text-fg"
                    >
                      <Minus className="size-4" aria-hidden />
                    </button>
                    <span className="text-sm font-semibold" aria-live="polite">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(pkg.id, qty + 1)}
                      disabled={qty >= MAX_QUANTITY}
                      aria-label={t("more", { name: pkg.name })}
                      className="flex h-10 w-11 items-center justify-center text-fg-muted hover:text-fg disabled:opacity-40"
                    >
                      <Plus className="size-4" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="h-fit space-y-5 p-5 lg:sticky lg:top-24">
        <h2 className="font-semibold">{t("summary")}</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-fg-muted">{t("creditsTotal")}</dt>
            <dd className="font-semibold">{format.number(summary.credits)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-fg-muted">{t("subtotal")}</dt>
            <dd>{money(summary.net)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-fg-muted">{vat.profileComplete ? t("vat", { rate: vat.rate }) : t("vatUnknown")}</dt>
            <dd>{vat.profileComplete ? money(summary.vatAmount) : "—"}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-line pt-2 text-base">
            <dt className="font-semibold">{t("total")}</dt>
            <dd className="font-semibold">{vat.profileComplete ? money(summary.total) : "—"}</dd>
          </div>
        </dl>
        {vat.profileComplete && vat.note && <p className="text-xs leading-relaxed text-fg-subtle">{vat.note}</p>}

        {!vat.profileComplete ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-[var(--radius-control)] border border-warning bg-warning-soft px-3.5 py-3 text-sm">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
              <span>{t("profileMissing")}</span>
            </div>
            <ButtonLink href={PORTAL_PATHS.billingProfile} className="w-full">
              {t("completeProfile")}
            </ButtonLink>
          </div>
        ) : methods.length === 0 ? (
          <p className="text-sm text-fg-muted">{t("noMethods")}</p>
        ) : (
          <>
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium">{t("paymentMethod")}</legend>
              {methods.map((value) => (
                <label
                  key={value}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border px-3.5 py-2.5 text-sm",
                    method === value ? "border-brand-line bg-brand-soft" : "border-line-strong",
                  )}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    checked={method === value}
                    onChange={() => setMethod(value)}
                    className="accent-[var(--color-brand)]"
                  />
                  <span>
                    <span className="font-medium">{t(`method.${value}.label`)}</span>
                    <span className="block text-xs text-fg-muted">{t(`method.${value}.hint`)}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            {error && <FormAlert tone="error">{error}</FormAlert>}
            <Button
              className="w-full"
              loading={busy}
              disabled={summary.credits === 0 || !method}
              onClick={() => void pay()}
            >
              {!busy && <CreditCard className="size-4" aria-hidden />}
              {summary.credits === 0 ? t("pickPackage") : t("pay", { total: money(summary.total) })}
            </Button>
            <p className="text-xs leading-relaxed text-fg-subtle">{t("redirectHint")}</p>
          </>
        )}
      </Card>
    </div>
  );
}
