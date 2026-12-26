"use server";

import { fail, ok, type ActionResult } from "@/lib/action-result";

import { PortalApiError, portalFetch } from "../api";
import { getPortalSession } from "../auth/session";
import { getTicket } from "./api";
import { toTicketRow } from "./mappers";
import { MAX_SUBJECT_LENGTH, MAX_TICKET_ATTACHMENT_BYTES, MAX_TICKET_TEXT_LENGTH, type PortalTicket } from "./types";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

function failure<T>(err: unknown): ActionResult<T> {
  return fail(err instanceof PortalApiError ? err.message : "generic");
}

/** Text + optional file from a FormData, or an error code. */
function readMessage(form: FormData, requireText: boolean): { text: string; file: File | null } | string {
  const text = form.get("text");
  const file = form.get("file");
  if (typeof text !== "string" || text.length > MAX_TICKET_TEXT_LENGTH) return "invalid";
  if (file !== null && !(file instanceof File)) return "invalid";
  const realFile = file && file.size > 0 ? file : null;
  if (realFile && realFile.size > MAX_TICKET_ATTACHMENT_BYTES) return "attachmentTooLarge";
  if (requireText ? !text.trim() : !text.trim() && !realFile) return "invalid";
  return { text: text.trim(), file: realFile };
}

export async function createTicketAction(form: FormData): Promise<ActionResult<{ id: string }>> {
  const subject = form.get("subject");
  if (typeof subject !== "string" || subject.trim().length < 2 || subject.length > MAX_SUBJECT_LENGTH) {
    return fail("invalid");
  }
  const message = readMessage(form, true);
  if (typeof message === "string") return fail(message);
  if (!(await getPortalSession())) return fail("sessionExpired");

  const body = new FormData();
  body.set("subject", subject.trim());
  body.set("message", message.text);
  if (message.file) body.set("file", message.file, message.file.name);
  try {
    const ticket = toTicketRow(await portalFetch<unknown>("/admin/marketplace/tickets", { method: "POST", body }));
    return ok({ id: ticket.id });
  } catch (err) {
    return failure(err);
  }
}

export async function replyTicketAction(id: string, form: FormData): Promise<ActionResult<PortalTicket>> {
  if (!OBJECT_ID.test(id)) return fail("invalid");
  const message = readMessage(form, false);
  if (typeof message === "string") return fail(message);
  if (!(await getPortalSession())) return fail("sessionExpired");

  const body = new FormData();
  if (message.text) body.set("message", message.text);
  if (message.file) body.set("file", message.file, message.file.name);
  try {
    await portalFetch<unknown>(`/admin/marketplace/tickets/${id}/reply`, { method: "POST", body });
    return ok(await getTicket(id));
  } catch (err) {
    return failure(err);
  }
}

export async function closeTicketAction(id: string): Promise<ActionResult<PortalTicket>> {
  if (!OBJECT_ID.test(id)) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    await portalFetch<unknown>(`/admin/marketplace/tickets/${id}/close`, { method: "PATCH" });
    return ok(await getTicket(id));
  } catch (err) {
    return failure(err);
  }
}

/** Polled by the open thread. */
export async function getTicketAction(id: string): Promise<ActionResult<PortalTicket>> {
  if (!OBJECT_ID.test(id)) return fail("invalid");
  if (!(await getPortalSession())) return fail("sessionExpired");
  try {
    return ok(await getTicket(id));
  } catch (err) {
    return failure(err);
  }
}
