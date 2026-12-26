"use server";

import { fail, ok, type ActionResult } from "@/lib/action-result";

import { PortalApiError, portalFetch } from "../api";
import { getPortalSession } from "../auth/session";
import { MAX_KEY_LABEL_LENGTH, isValidWebhookUrl } from "./limits";
import { toRevealed } from "./mappers";
import type { ApiKeyMode, RevealedSecrets } from "./types";

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const BASE = "/api/api-credentials";

function failure<T>(err: unknown): ActionResult<T> {
  return fail(err instanceof PortalApiError ? err.message : "generic");
}

async function run<T>(id: string | null, body: () => Promise<T>): Promise<ActionResult<T>> {
  if (id !== null && !OBJECT_ID.test(id)) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    return ok(await body());
  } catch (err) {
    return failure(err);
  }
}

function cleanLabel(value: string): string | null {
  const label = value.trim();
  if (!label || label.length > MAX_KEY_LABEL_LENGTH) return null;
  return label;
}

/** New key pair. The secret (and webhook secret) come back only in this response. */
export async function createApiKeyAction(input: {
  label: string;
  mode: ApiKeyMode;
  webhookUrl: string;
}): Promise<ActionResult<RevealedSecrets>> {
  const label = cleanLabel(input.label);
  const webhookUrl = input.webhookUrl.trim();
  if (!label || (input.mode !== "live" && input.mode !== "test")) return fail("invalid");
  if (webhookUrl && !isValidWebhookUrl(webhookUrl)) return fail("webhookUrl");
  return run(null, async () =>
    toRevealed(
      await portalFetch<unknown>(BASE, {
        method: "POST",
        body: JSON.stringify({
          label,
          mode: input.mode,
          ...(webhookUrl ? { webhookUrl } : {}),
        }),
      }),
    ),
  );
}

/**
 * Rename and/or set the webhook URL (empty = remove it). The first time a
 * URL is saved the backend mints the signing secret and returns it once.
 */
export async function updateApiKeyAction(
  id: string,
  input: { label: string; webhookUrl: string },
): Promise<ActionResult<RevealedSecrets>> {
  const label = cleanLabel(input.label);
  const webhookUrl = input.webhookUrl.trim();
  if (!label) return fail("invalid");
  if (webhookUrl && !isValidWebhookUrl(webhookUrl)) return fail("webhookUrl");
  return run(id, async () =>
    toRevealed(
      await portalFetch<unknown>(`${BASE}/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ label, webhookUrl: webhookUrl || null }),
      }),
    ),
  );
}

export async function toggleApiKeyAction(id: string): Promise<ActionResult<boolean>> {
  return run(id, async () => {
    const res = await portalFetch<{ isActive: boolean }>(`${BASE}/${id}/toggle`, { method: "PATCH" });
    return res.isActive === true;
  });
}

/** Replaces the key AND the secret; the old pair stops working at once. */
export async function rotateApiKeyAction(id: string): Promise<ActionResult<RevealedSecrets>> {
  return run(id, async () => toRevealed(await portalFetch<unknown>(`${BASE}/${id}/rotate`, { method: "POST" })));
}

export async function rotateWebhookSecretAction(id: string): Promise<ActionResult<RevealedSecrets>> {
  return run(id, async () => {
    const revealed = toRevealed(
      await portalFetch<unknown>(`${BASE}/${id}/rotate-webhook-secret`, {
        method: "POST",
      }),
    );
    // Only the webhook secret changed; don't present the (unchanged) key as new.
    return { ...revealed, key: null, secret: null };
  });
}

export async function deleteApiKeyAction(id: string): Promise<ActionResult<true>> {
  return run(id, async () => {
    await portalFetch<unknown>(`${BASE}/${id}`, { method: "DELETE" });
    return true as const;
  });
}

export async function retryWebhookAction(id: string): Promise<ActionResult<true>> {
  return run(id, async () => {
    await portalFetch<unknown>(`/admin/webhook-deliveries/${id}/retry`, {
      method: "POST",
    });
    return true as const;
  });
}

export async function resolveWebhookAction(id: string): Promise<ActionResult<true>> {
  return run(id, async () => {
    await portalFetch<unknown>(`/admin/webhook-deliveries/${id}/resolve`, {
      method: "POST",
    });
    return true as const;
  });
}

export interface WebhookTestOutcome {
  ok: boolean;
  status: number | null;
  durationMs: number;
  error: string | null;
}

/** Sends one signed `webhook.test` event to the key's webhook URL right away. */
export async function testWebhookAction(id: string): Promise<ActionResult<WebhookTestOutcome>> {
  return run(id, async () => {
    const res = await portalFetch<Record<string, unknown>>(`/admin/webhook-test/${id}`, { method: "POST" });
    return {
      ok: res.ok === true,
      status: typeof res.status === "number" ? res.status : null,
      durationMs: typeof res.durationMs === "number" ? res.durationMs : 0,
      error: typeof res.error === "string" ? res.error : null,
    };
  });
}
