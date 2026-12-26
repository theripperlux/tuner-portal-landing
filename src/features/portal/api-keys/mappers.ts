import type { PortalApiCall, PortalApiKey, PortalWebhookFailure, RevealedSecrets } from "./types";

/*
 * Backend documents → what the portal renders. The key secret and webhook
 * secret only pass through `toRevealed` (create / new-secret responses);
 * list rows never carry them.
 */

type Raw = Record<string, unknown>;

function asRecord(value: unknown): Raw {
  return typeof value === "object" && value !== null ? (value as Raw) : {};
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function idOf(value: unknown): string {
  if (typeof value === "string") return value;
  const record = asRecord(value);
  return "_id" in record ? idOf(record._id) : "";
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function toApiKey(input: unknown): PortalApiKey {
  const r = asRecord(input);
  return {
    id: idOf(r._id),
    label: str(r.label),
    key: str(r.key),
    mode: r.mode === "test" ? "test" : "live",
    active: r.isActive !== false,
    webhookUrl: str(r.webhookUrl) || null,
    createdAt: str(r.createdAt) || null,
  };
}

export function toRevealed(input: unknown): RevealedSecrets {
  const r = asRecord(input);
  return {
    label: str(r.label),
    key: str(r.key) || null,
    secret: str(r.secret) || null,
    webhookSecret: str(r.webhookSecret) || null,
  };
}

export function toApiCall(input: unknown): PortalApiCall {
  const r = asRecord(input);
  return {
    id: idOf(r._id),
    credentialId: idOf(r.credential),
    method: str(r.method),
    endpoint: str(r.endpoint),
    status: num(r.status) ?? 0,
    ip: str(r.ip),
    createdAt: str(r.createdAt) || null,
  };
}

export function toWebhookFailure(input: unknown): PortalWebhookFailure {
  const r = asRecord(input);
  return {
    id: idOf(r._id),
    credentialId: idOf(r.apiCredential),
    event: str(r.event),
    targetUrl: str(r.targetUrl),
    attempts: num(r.attempts) ?? 0,
    responseStatus: num(r.responseStatus),
    errorMessage: str(r.errorMessage),
    failedAt: str(r.failedAt) || null,
    lastRetryAt: str(r.lastRetryAt) || null,
  };
}
