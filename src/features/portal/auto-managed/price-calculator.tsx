"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";

import { compareJob, type JobPrice } from "./calc";
import { CATEGORY_ORDER, VEHICLE_ORDER, labelOf, sortBy } from "./labels";
import type { AccountPricing } from "./types";

const CHECKBOX = "size-4 rounded border-line-strong accent-[var(--tp-brand)]";

/** Compare one job's price with Auto-Managed (our team) and without (your team). */
export function PriceCalculator({ pricing }: { pricing: AccountPricing }) {
  const t = useTranslations("Portal.autoManaged");
  const format = useFormatter();

  const prices = pricing.managedPrices.filter(
    (p) => p.category.toUpperCase() !== "DTC",
  );
  const vehicles = useMemo(
    () =>
      sortBy(
        VEHICLE_ORDER,
        prices.map((p) => p.makeType),
      ),
    [prices],
  );
  const [makeType, setMakeType] = useState(vehicles[0] ?? "CAR");
  const categories = useMemo(
    () =>
      sortBy(
        CATEGORY_ORDER,
        prices.filter((p) => p.makeType === makeType).map((p) => p.category),
      ),
    [prices, makeType],
  );
  const [dtcOnly, setDtcOnly] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [dtc, setDtc] = useState(false);
  const [cvn, setCvn] = useState(false);

  const selected = picked.filter((c) => categories.includes(c));
  const result = compareJob(pricing, {
    makeType,
    dtcOnly,
    categories: selected,
    dtc,
    cvn,
  });
  const empty = !dtcOnly && selected.length === 0;

  const credits = (n: number) =>
    t("credits", { amount: format.number(n, { maximumFractionDigits: 2 }) });
  const money = (n: number) =>
    pricing.creditPrice > 0
      ? t("calc.approx", {
          money: format.number(n * pricing.creditPrice, {
            style: "currency",
            currency: pricing.currency,
          }),
        })
      : null;
  const toggle = (c: string) =>
    setPicked((cur) =>
      cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c],
    );

  return (
    <Card className="p-6">
      <h2 className="flex items-center gap-2 font-semibold">
        <Calculator className="size-5 text-brand" aria-hidden />
        {t("calc.title")}
      </h2>
      <p className="mt-1 text-sm text-fg-muted">{t("calc.lead")}</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-5">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{t("calc.vehicle")}</span>
            <select
              value={makeType}
              onChange={(e) => setMakeType(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg focus:border-brand focus:outline-none"
            >
              {(vehicles.length > 0 ? vehicles : ["CAR"]).map((v) => (
                <option key={v} value={v}>
                  {labelOf(t, "vehicles", v)}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-medium">
              {t("calc.jobType")}
            </legend>
            {[false, true].map((value) => (
              <label
                key={String(value)}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="radio"
                  name="am-job-type"
                  checked={dtcOnly === value}
                  onChange={() => setDtcOnly(value)}
                  className="size-4 accent-[var(--tp-brand)]"
                />
                {value ? t("calc.jobDtcOnly") : t("calc.jobSolutions")}
              </label>
            ))}
          </fieldset>

          {!dtcOnly && (
            <fieldset className="space-y-2">
              <legend className="mb-1.5 text-sm font-medium">
                {t("calc.categories")}
              </legend>
              {categories.length === 0 && (
                <p className="text-sm text-fg-muted">{t("prices.noPrices")}</p>
              )}
              {categories.map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.includes(c)}
                    onChange={() => toggle(c)}
                    className={CHECKBOX}
                  />
                  {labelOf(t, "categories", c)}
                </label>
              ))}
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={dtc}
                  onChange={(e) => setDtc(e.target.checked)}
                  className={CHECKBOX}
                />
                {t("calc.withDtc")}
              </label>
            </fieldset>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={cvn}
              onChange={(e) => setCvn(e.target.checked)}
              className={CHECKBOX}
            />
            {t("calc.withCvn")}
          </label>
        </div>

        <div className="space-y-3">
          {empty ? (
            <p className="rounded-xl border border-line bg-surface-2 p-4 text-sm text-fg-muted">
              {t("calc.pickCategory")}
            </p>
          ) : (
            <>
              <ResultBox
                title={t("calc.resultManaged")}
                highlight
                price={result.managed}
                credits={credits}
                money={money}
                labels={{
                  work: t("calc.workFee"),
                  saving: (n) => t("calc.dealSaving", { amount: credits(n) }),
                  dtc: t("calc.dtcFee"),
                  cvn: t("calc.cvnFee"),
                  total: t("calc.total"),
                }}
              />
              <ResultBox
                title={t("calc.resultOwn")}
                price={result.own}
                credits={credits}
                money={money}
                labels={{
                  work: t("calc.workFeeOwn"),
                  saving: () => "",
                  dtc: t("calc.dtcFee"),
                  cvn: t("calc.cvnFee"),
                  total: t("calc.total"),
                }}
              />
            </>
          )}
          <p className="text-xs leading-relaxed text-fg-subtle">
            {t("chargedNote")}
          </p>
        </div>
      </div>
    </Card>
  );
}

function ResultBox({
  title,
  highlight,
  price,
  credits,
  money,
  labels,
}: {
  title: string;
  highlight?: boolean;
  price: JobPrice;
  credits: (n: number) => string;
  money: (n: number) => string | null;
  labels: {
    work: string;
    saving: (n: number) => string;
    dtc: string;
    cvn: string;
    total: string;
  };
}) {
  const saving = Math.round((price.workBase - price.work) * 100) / 100;
  const approx = money(price.total);
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        highlight
          ? "border-brand-line bg-brand-soft"
          : "border-line bg-bg-raised",
      )}
    >
      <p className="text-sm font-semibold">{title}</p>
      <dl className="mt-2 space-y-1 text-sm text-fg-muted">
        <Row label={labels.work} value={credits(price.workBase)} />
        {saving > 0 && (
          <p className="text-emerald-700 dark:text-emerald-400">
            {labels.saving(saving)}
          </p>
        )}
        {price.dtcFee > 0 && (
          <Row label={labels.dtc} value={credits(price.dtcFee)} />
        )}
        {price.cvnFee > 0 && (
          <Row label={labels.cvn} value={credits(price.cvnFee)} />
        )}
      </dl>
      <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-line pt-3">
        <span className="text-sm font-medium">{labels.total}</span>
        <span className="text-end">
          <span className="text-lg font-semibold tabular-nums">
            {credits(price.total)}
          </span>
          {approx && (
            <span className="block text-xs text-fg-muted">{approx}</span>
          )}
        </span>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
