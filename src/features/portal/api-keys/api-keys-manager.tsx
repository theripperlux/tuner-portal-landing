"use client";

import { useState, useTransition, type FormEvent } from "react";
import { KeyRound, Pencil, Plus, Power, RefreshCw, Trash2, TriangleAlert, Webhook } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { CopyButton } from "@/features/app-ui/copy-button";
import { Field, Input } from "@/features/forms/ui";
import { useRouter } from "@/features/portal/navigation";
import type { ActionResult } from "@/lib/action-result";

import { FormAlert, useErrorText } from "../components/form-bits";
import { WebhookTestButton } from "./webhook-test-button";
import { PortalDialog } from "../components/portal-dialog";
import {
  createApiKeyAction,
  deleteApiKeyAction,
  rotateApiKeyAction,
  rotateWebhookSecretAction,
  toggleApiKeyAction,
  updateApiKeyAction,
} from "./actions";
import { MAX_KEY_LABEL_LENGTH, MAX_WEBHOOK_URL_LENGTH } from "./limits";
import type { ApiKeyMode, PortalApiKey, RevealedSecrets } from "./types";

type Confirm = {
  kind: "rotate" | "rotateWebhook" | "delete" | "disable";
  key: PortalApiKey;
};
type Editor = { mode: "create" } | { mode: "edit"; key: PortalApiKey };

export function ApiKeysManager({ keys }: { keys: PortalApiKey[] }) {
  const t = useTranslations("Portal.apiKeys");
  const format = useFormatter();
  const router = useRouter();
  const errorText = useErrorText();

  const [editor, setEditor] = useState<Editor | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [revealed, setRevealed] = useState<RevealedSecrets | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startRefresh] = useTransition();

  const refresh = () => startRefresh(() => router.refresh());

  const finish = <T,>(result: ActionResult<T>, onOk: (data: T) => void): boolean => {
    if (!result.ok) {
      setError(errorText(result.error));
      return false;
    }
    setError(null);
    onOk(result.data);
    refresh();
    return true;
  };

  const showSecretsIfAny = (data: RevealedSecrets) => {
    if (data.secret || data.webhookSecret) setRevealed(data);
  };

  const toggle = async (key: PortalApiKey) => {
    setBusy(true);
    finish(await toggleApiKeyAction(key.id), () => undefined);
    setBusy(false);
  };

  const runConfirm = async () => {
    if (!confirm) return;
    setBusy(true);
    const { kind, key } = confirm;
    let done = false;
    if (kind === "rotate") done = finish(await rotateApiKeyAction(key.id), showSecretsIfAny);
    else if (kind === "rotateWebhook") done = finish(await rotateWebhookSecretAction(key.id), showSecretsIfAny);
    else if (kind === "delete") done = finish(await deleteApiKeyAction(key.id), () => undefined);
    else done = finish(await toggleApiKeyAction(key.id), () => undefined);
    setBusy(false);
    if (done) setConfirm(null);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{t("keysTitle")}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-fg-muted">{t("keysLead")}</p>
        </div>
        <Button
          onClick={() => {
            setError(null);
            setEditor({ mode: "create" });
          }}
        >
          <Plus className="size-4" aria-hidden />
          {t("create")}
        </Button>
      </div>

      {error && !editor && !confirm && <FormAlert tone="error">{error}</FormAlert>}

      {keys.length === 0 ? (
        <Card className="p-10 text-center">
          <KeyRound className="mx-auto size-6 text-fg-subtle" aria-hidden />
          <p className="mt-3 font-semibold">{t("emptyTitle")}</p>
          <p className="mt-1 text-sm text-fg-muted">{t("emptyBody")}</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {keys.map((key) => (
            <Card key={key.id} className={cn("p-5", !key.active && "opacity-70")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold break-words">{key.label || t("unnamed")}</p>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        key.mode === "live" ? "bg-brand-soft text-brand" : "bg-surface-2 text-fg-muted",
                      )}
                    >
                      {key.mode === "live" ? t("modeLive") : t("modeTest")}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        key.active ? "bg-success-soft text-success" : "bg-surface-2 text-fg-muted",
                      )}
                    >
                      {key.active ? t("active") : t("disabled")}
                    </span>
                  </div>
                  {key.createdAt && (
                    <p className="mt-1 text-xs text-fg-subtle">
                      {t("createdOn", {
                        date: format.dateTime(new Date(key.createdAt), {
                          dateStyle: "medium",
                        }),
                      })}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    className="h-9 px-3"
                    onClick={() => {
                      setError(null);
                      setEditor({ mode: "edit", key });
                    }}
                  >
                    <Pencil className="size-4" aria-hidden />
                    {t("edit")}
                  </Button>
                  <Button
                    variant="secondary"
                    className="h-9 px-3"
                    disabled={busy}
                    onClick={() => {
                      setError(null);
                      if (key.active) setConfirm({ kind: "disable", key });
                      else void toggle(key);
                    }}
                  >
                    <Power className="size-4" aria-hidden />
                    {key.active ? t("disable") : t("enable")}
                  </Button>
                  <Button
                    variant="secondary"
                    className="h-9 px-3"
                    onClick={() => {
                      setError(null);
                      setConfirm({ kind: "rotate", key });
                    }}
                  >
                    <RefreshCw className="size-4" aria-hidden />
                    {t("rotate")}
                  </Button>
                  <Button
                    variant="secondary"
                    className="h-9 px-3"
                    aria-label={t("delete")}
                    title={t("delete")}
                    onClick={() => {
                      setError(null);
                      setConfirm({ kind: "delete", key });
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-xs font-medium tracking-wide text-fg-subtle uppercase">x-api-key</dt>
                  <dd className="mt-1 flex items-center gap-2">
                    <code className="min-w-0 truncate rounded-md bg-surface px-2 py-1 font-mono text-xs">
                      {key.key}
                    </code>
                    <CopyButton value={key.key} label={t("copy")} />
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs font-medium tracking-wide text-fg-subtle uppercase">{t("webhook")}</dt>
                  <dd className="mt-1 flex flex-wrap items-center gap-2">
                    {key.webhookUrl ? (
                      <>
                        <Webhook className="size-4 shrink-0 text-info" aria-hidden />
                        <span className="min-w-0 truncate font-mono text-xs" title={key.webhookUrl}>
                          {key.webhookUrl}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setConfirm({ kind: "rotateWebhook", key });
                          }}
                          className="shrink-0 text-xs font-medium text-fg-muted underline-offset-2 hover:text-fg hover:underline"
                        >
                          {t("rotateWebhook")}
                        </button>
                        <WebhookTestButton keyId={key.id} />
                      </>
                    ) : (
                      <span className="text-fg-muted">{t("noWebhook")}</span>
                    )}
                  </dd>
                </div>
              </dl>
            </Card>
          ))}
        </div>
      )}

      {editor && (
        <KeyEditor
          editor={editor}
          onClose={() => setEditor(null)}
          onSaved={(data) => {
            setEditor(null);
            refresh();
            showSecretsIfAny(data);
          }}
        />
      )}

      {confirm && (
        <PortalDialog
          title={t(`confirm.${confirm.kind}.title`, {
            label: confirm.key.label || t("unnamed"),
          })}
          description={t(`confirm.${confirm.kind}.body`)}
          dismissible={!busy}
          onClose={() => setConfirm(null)}
        >
          {error && (
            <div className="mb-4">
              <FormAlert tone="error">{error}</FormAlert>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => setConfirm(null)}>
              {t("cancel")}
            </Button>
            <Button loading={busy} onClick={() => void runConfirm()}>
              {t(`confirm.${confirm.kind}.action`)}
            </Button>
          </div>
        </PortalDialog>
      )}

      {revealed && <SecretsDialog secrets={revealed} onClose={() => setRevealed(null)} />}
    </section>
  );
}

function KeyEditor({
  editor,
  onClose,
  onSaved,
}: {
  editor: Editor;
  onClose: () => void;
  onSaved: (data: RevealedSecrets) => void;
}) {
  const t = useTranslations("Portal.apiKeys");
  const errorText = useErrorText();
  const existing = editor.mode === "edit" ? editor.key : null;

  const [label, setLabel] = useState(existing ? existing.label : "");
  const [mode, setMode] = useState<ApiKeyMode>("test");
  const [webhookUrl, setWebhookUrl] = useState(existing && existing.webhookUrl ? existing.webhookUrl : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = existing
      ? await updateApiKeyAction(existing.id, { label, webhookUrl })
      : await createApiKeyAction({ label, mode, webhookUrl });
    setBusy(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    onSaved(result.data);
  };

  return (
    <PortalDialog
      title={existing ? t("editTitle") : t("createTitle")}
      description={existing ? undefined : t("createLead")}
      dismissible={!busy}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <Field id="key-label" label={t("label")} hint={t("labelHint")}>
          <Input
            id="key-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={MAX_KEY_LABEL_LENGTH}
            required
            autoFocus
          />
        </Field>

        {!existing && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{t("mode")}</legend>
            {(["test", "live"] as const).map((value) => (
              <label
                key={value}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-[var(--radius-control)] border px-3.5 py-3 text-sm",
                  mode === value ? "border-brand-line bg-brand-soft" : "border-line-strong",
                )}
              >
                <input
                  type="radio"
                  name="mode"
                  value={value}
                  checked={mode === value}
                  onChange={() => setMode(value)}
                  className="mt-0.5 accent-[var(--color-brand)]"
                />
                <span>
                  <span className="font-semibold">{value === "live" ? t("modeLive") : t("modeTest")}</span>
                  <span className="mt-0.5 block text-fg-muted">
                    {value === "live" ? t("modeLiveHint") : t("modeTestHint")}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
        )}

        <Field id="key-webhook" label={t("webhookUrl")} optional={t("optional")} hint={t("webhookUrlHint")}>
          <Input
            id="key-webhook"
            type="url"
            inputMode="url"
            placeholder="https://"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            maxLength={MAX_WEBHOOK_URL_LENGTH}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" disabled={busy} onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button type="submit" loading={busy} disabled={!label.trim()}>
            {existing ? t("save") : t("create")}
          </Button>
        </div>
      </form>
    </PortalDialog>
  );
}

function SecretRow({ name, value }: { name: string; value: string }) {
  const t = useTranslations("Portal.apiKeys");
  return (
    <div>
      <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">{name}</p>
      <div className="mt-1 flex items-center gap-2">
        <code className="min-w-0 flex-1 rounded-md bg-surface px-2.5 py-2 font-mono text-xs break-all select-all">
          {value}
        </code>
        <CopyButton value={value} label={t("copy")} />
      </div>
    </div>
  );
}

/** Shown once after create / new secret — the backend never returns these again. */
function SecretsDialog({ secrets, onClose }: { secrets: RevealedSecrets; onClose: () => void }) {
  const t = useTranslations("Portal.apiKeys");
  return (
    <PortalDialog title={t("secretsTitle")} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-[var(--radius-control)] border border-warning bg-warning-soft px-3.5 py-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          <span>{t("secretsWarning")}</span>
        </div>
        {secrets.key && secrets.secret && <SecretRow name="x-api-key" value={secrets.key} />}
        {secrets.secret && <SecretRow name="x-api-secret" value={secrets.secret} />}
        {secrets.webhookSecret && <SecretRow name={t("webhookSecret")} value={secrets.webhookSecret} />}
        <div className="flex justify-end pt-2">
          <Button onClick={onClose}>{t("secretsDone")}</Button>
        </div>
      </div>
    </PortalDialog>
  );
}
