"use client";

import { useState, type FormEvent } from "react";
import { ExternalLink, Globe, LifeBuoy } from "lucide-react";
import { signOut } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";

import { Button, Field, Input } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { CopyButton } from "@/features/app-ui/copy-button";
import { Link } from "@/features/portal/navigation";
import { Link as SiteLink } from "@/i18n/routing";

import { PORTAL_PATHS } from "../auth/constants";
import { FormAlert, useErrorText } from "../components/form-bits";
import { addOwnDomainsAction, type AddedDomains, type DnsRecordView } from "./actions";

function RecordRow({ label, host, record }: { label: string; host: string; record: DnsRecordView }) {
  const t = useTranslations("Portal.settings.domains");
  return (
    <div className="rounded-xl border border-line p-4">
      <p className="text-xs font-semibold tracking-wide text-fg-subtle uppercase">{label}</p>
      <p className="mt-1 font-mono text-sm break-all">{host}</p>
      {record.type ? (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-fg-subtle">{t("recordType")}</dt>
          <dd className="font-mono font-semibold">{record.type}</dd>
          <dt className="text-fg-subtle">{t("recordName")}</dt>
          <dd className="flex items-center gap-2 font-mono">
            {record.name}
            <CopyButton value={record.name} label={t("copy")} />
          </dd>
          <dt className="text-fg-subtle">{t("recordValue")}</dt>
          <dd className="flex items-center gap-2 font-mono break-all">
            {record.value || "—"}
            {record.value && <CopyButton value={record.value} label={t("copy")} />}
          </dd>
        </dl>
      ) : (
        <p className="mt-3 text-sm text-fg-muted">{t("recordByEmail")}</p>
      )}
    </div>
  );
}

/**
 * API-only accounts can add their own two addresses at any time — no
 * approval. Afterwards the account runs its own admin panel and customer
 * portal there (and signs in there); its API keys keep working.
 */
export function DomainsForm() {
  const t = useTranslations("Portal.settings.domains");
  const locale = useLocale();
  const errorText = useErrorText();
  const [adminDomain, setAdminDomain] = useState("");
  const [customerDomain, setCustomerDomain] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<AddedDomains | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setBusy(true);
    const result = await addOwnDomainsAction({ adminDomain, customerDomain });
    setBusy(false);
    setConfirming(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setAdded(result.data);
  };

  if (added) {
    const adminUrl = `https://${added.adminDomain}`;
    return (
      <Card className="space-y-5 p-6">
        <div className="flex items-start gap-3">
          <Globe className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          <div>
            <h2 className="font-semibold">{t("doneTitle")}</h2>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t("doneLead")}</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <RecordRow label={t("adminLabel")} host={added.adminDomain} record={added.dns.admin} />
          <RecordRow label={t("customerLabel")} host={added.customerDomain} record={added.dns.customer} />
        </div>
        <p className="text-sm text-fg-muted">{t("doneNext")}</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={adminUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            {t("openPanel")} <ExternalLink className="size-4" aria-hidden />
          </a>
          <Button variant="secondary" onClick={() => signOut({ callbackUrl: `/${locale}/login` })}>
            {t("signOut")}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-start gap-3">
          <Globe className="mt-0.5 size-5 shrink-0 text-fg-subtle" aria-hidden />
          <div>
            <h2 className="font-semibold">{t("title")}</h2>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
          </div>
        </div>
        <ul className="list-disc space-y-1 ps-5 text-sm text-fg-muted">
          <li>{t("rule1")}</li>
          <li>{t("rule2")}</li>
          <li>{t("rule3")}</li>
        </ul>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="dom-admin" label={t("adminLabel")} hint={t("adminHint")}>
            <Input
              id="dom-admin"
              value={adminDomain}
              onChange={(e) => {
                setAdminDomain(e.target.value);
                setConfirming(false);
              }}
              placeholder="admin.yourcompany.com"
              autoComplete="off"
              maxLength={253}
              required
            />
          </Field>
          <Field id="dom-customer" label={t("customerLabel")} hint={t("customerHint")}>
            <Input
              id="dom-customer"
              value={customerDomain}
              onChange={(e) => {
                setCustomerDomain(e.target.value);
                setConfirming(false);
              }}
              placeholder="portal.yourcompany.com"
              autoComplete="off"
              maxLength={253}
              required
            />
          </Field>
        </div>
        {confirming && (
          <p role="status" className="rounded-xl border border-warning bg-warning-soft p-3 text-sm">
            {t("confirm")}
          </p>
        )}
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-4 text-sm">
            <SiteLink href="/setup-guide" className="font-semibold text-brand hover:underline">
              {t("guide")}
            </SiteLink>
            <Link
              href={`${PORTAL_PATHS.root}/support/new`}
              className="inline-flex items-center gap-1.5 text-fg-muted hover:text-fg"
            >
              <LifeBuoy className="size-4" aria-hidden />
              {t("help")}
            </Link>
          </div>
          <Button type="submit" loading={busy}>
            {confirming ? t("confirmButton") : t("submit")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
