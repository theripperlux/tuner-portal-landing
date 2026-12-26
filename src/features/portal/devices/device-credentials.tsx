"use client";

import { useState, type FormEvent } from "react";
import { Cpu } from "lucide-react";
import { useTranslations } from "next-intl";

import { Card } from "@/features/app-ui/card";
import { Button, Field, Input, cn } from "@/features/forms/ui";

import { FormAlert, PasswordInput, useErrorText } from "../components/form-bits";
import { saveDeviceCredentialsAction, setAutoDecodeAction, toggleDeviceAction } from "./actions";
import { DEVICE_VENDORS, type DeviceKey, type DeviceStatus, type DeviceVendor } from "./vendors";

/** Fields that hold a secret (hidden while typing); ids stay readable. */
const SECRET_FIELDS = new Set(["clientSecret", "apiKey", "apiToken"]);

/**
 * Slave-tool, DTC and CVN accounts. Values are write-only: the page shows
 * whether a tool is connected and active, never the saved secrets.
 */
export function DeviceCredentials({ initial }: { initial: Record<DeviceKey, DeviceStatus> }) {
  const t = useTranslations("Portal.devices");
  const [statuses, setStatuses] = useState(initial);
  const update = (key: DeviceKey, patch: Partial<DeviceStatus>) =>
    setStatuses((cur) => ({ ...cur, [key]: { ...cur[key], ...patch } }));

  return (
    <Card className="space-y-5 p-6">
      <div className="flex items-start gap-3">
        <Cpu className="mt-0.5 size-5 shrink-0 text-fg-subtle" aria-hidden />
        <div>
          <h2 className="font-semibold">{t("title")}</h2>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
        </div>
      </div>
      <div className="space-y-4">
        {DEVICE_VENDORS.map((vendor) => (
          <VendorRow
            key={vendor.key}
            vendor={vendor}
            status={statuses[vendor.key]}
            onChange={(patch) => update(vendor.key, patch)}
          />
        ))}
      </div>
    </Card>
  );
}

function VendorRow({
  vendor,
  status,
  onChange,
}: {
  vendor: DeviceVendor;
  status: DeviceStatus;
  onChange: (patch: Partial<DeviceStatus>) => void;
}) {
  const t = useTranslations("Portal.devices");
  const errorText = useErrorText();
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"save" | "toggle" | "decode" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy("save");
    setError(null);
    setSaved(false);
    const result = await saveDeviceCredentialsAction(vendor.key, values);
    setBusy(null);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setValues({});
    setSaved(true);
    onChange({ hasCredentials: true, isActive: result.data.isActive });
  };

  const toggle = async () => {
    setBusy("toggle");
    setError(null);
    const result = await toggleDeviceAction(vendor.key, !status.isActive);
    setBusy(null);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    onChange({ isActive: result.data });
  };

  const toggleDecode = async () => {
    setBusy("decode");
    setError(null);
    const result = await setAutoDecodeAction(vendor.key, !(status.autoDecode ?? true));
    setBusy(null);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    onChange({ autoDecode: result.data });
  };

  let badge = t("notConnected");
  if (status.hasCredentials) badge = status.isActive ? t("active") : t("inactive");
  const blocked = vendor.slave && status.autoDecode === true && !(status.hasCredentials && status.isActive);

  return (
    <form onSubmit={save} className="space-y-4 rounded-xl border border-line bg-bg-raised p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium">{t(`vendors.${vendor.key}.title`)}</p>
          <p className="mt-0.5 text-sm text-fg-muted">{t(`vendors.${vendor.key}.description`)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-xs font-medium",
              status.hasCredentials && status.isActive ? "border-brand-line text-brand" : "border-line text-fg-muted",
            )}
          >
            {badge}
          </span>
          {status.hasCredentials && (
            <Switch checked={status.isActive} label={t("activeLabel")} disabled={busy !== null} onClick={toggle} />
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {vendor.fields.map((field) => {
          const id = `device-${vendor.key}-${field}`;
          const props = {
            id,
            name: field,
            autoComplete: "off",
            value: values[field] ?? "",
            maxLength: 2000,
            placeholder: status.hasCredentials ? t("savedPlaceholder") : "",
            onChange: (e: { target: { value: string } }) => setValues((cur) => ({ ...cur, [field]: e.target.value })),
          };
          return (
            <Field key={field} id={id} label={t(`fields.${field}`)}>
              {SECRET_FIELDS.has(field) ? <PasswordInput {...props} /> : <Input {...props} />}
            </Field>
          );
        })}
      </div>

      {vendor.slave && (
        <div className="flex items-start justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="text-sm font-medium">{t("autoDecode")}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">
              {status.autoDecode ? t("autoDecodeOn") : t("autoDecodeOff")}
            </p>
            {blocked && <p className="mt-1 text-xs leading-relaxed text-brand">{t("blocked")}</p>}
          </div>
          <Switch
            checked={status.autoDecode === true}
            label={t("autoDecode")}
            disabled={busy !== null}
            onClick={toggleDecode}
          />
        </div>
      )}

      {error && <FormAlert tone="error">{error}</FormAlert>}
      {saved && !error && <FormAlert tone="success">{t("saved")}</FormAlert>}
      <Button type="submit" variant="secondary" loading={busy === "save"}>
        {status.hasCredentials ? t("update") : t("save")}
      </Button>
    </form>
  );
}

function Switch({
  checked,
  label,
  disabled,
  onClick,
}: {
  checked: boolean;
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60",
        checked ? "bg-brand" : "bg-line-strong",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-white shadow transition-all",
          checked ? "start-5.5" : "start-0.5",
        )}
      />
    </button>
  );
}
