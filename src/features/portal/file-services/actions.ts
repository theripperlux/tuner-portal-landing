"use server";

import { fail, ok, type ActionResult } from "@/lib/action-result";

import { PortalApiError, portalFetch } from "../api";
import { getPortalSession } from "../auth/session";
import { getFileServiceMessages } from "./api";
import { toMessage } from "./mappers";
import { MAX_CHAT_ATTACHMENT_BYTES, MAX_CHAT_TEXT_LENGTH } from "./limits";
import type { PortalMessage } from "./types";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

function failure<T>(err: unknown): ActionResult<T> {
  return fail(err instanceof PortalApiError ? err.message : "generic");
}

/** Latest chat of one of the account's files (polled by the open page). */
export async function getMessagesAction(id: string): Promise<ActionResult<PortalMessage[]>> {
  if (!OBJECT_ID.test(id)) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    return ok(await getFileServiceMessages(id));
  } catch (err) {
    return failure(err);
  }
}

/**
 * Post as the account's team. `internal` = a note only the platform team
 * sees; otherwise the message is part of the conversation the account's
 * app may show its customer.
 */
export async function sendMessageAction(id: string, form: FormData): Promise<ActionResult<PortalMessage>> {
  if (!OBJECT_ID.test(id)) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");

  const text = form.get("text");
  const internal = form.get("internal") === "true";
  const file = form.get("file");
  if (typeof text !== "string" || !text.trim() || text.length > MAX_CHAT_TEXT_LENGTH) return fail("invalid");
  if (file !== null && !(file instanceof File)) return fail("invalid");
  if (file && file.size > MAX_CHAT_ATTACHMENT_BYTES) return fail("attachmentTooLarge");

  const body = new FormData();
  body.set("text", text.trim());
  body.set("messageType", internal ? "note" : "conversation");
  if (file && file.size > 0) body.set("file", file, file.name);

  try {
    const message = await portalFetch<unknown>(`/admin/file-service/${id}/messages`, {
      method: "POST",
      body,
    });
    return ok(toMessage(message));
  } catch (err) {
    return failure(err);
  }
}

/**
 * Hand a job the account kept to our tuning team (`forward`), or take a
 * forwarded job back before work started (`takeBack`). Same rules as the
 * API's send-to-managed / withdraw-from-managed.
 */
export async function setJobForwardingAction(id: string, forward: boolean): Promise<ActionResult<null>> {
  if (!OBJECT_ID.test(id)) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    await portalFetch<unknown>(`/admin/file-service/${id}/${forward ? "send-to-managed" : "withdraw-from-managed"}`, {
      method: "POST",
    });
    return ok(null);
  } catch (err) {
    return failure(err);
  }
}
