"use server";

import { hasLocale } from "next-intl";
import { z } from "zod";

import { routing } from "@/i18n/routing";
import { getPublic, postPublic, BackendError } from "@/lib/backend";
import { looksLikeBot, type BotSignals } from "@/lib/bot-guard";
import { ok, fail, type ActionResult } from "@/lib/action-result";

export type ChatAuthor = "visitor" | "agent";

export interface ChatMessage {
  id: string;
  author: ChatAuthor;
  text: string;
  createdAt: string;
}

export interface ChatThread {
  status: "open" | "closed";
  messages: ChatMessage[];
}

export interface StartedChat extends ChatThread {
  chatId: string;
  token: string;
}

const PATH_REGEX = /^\/[A-Za-z0-9\-._~/%]{0,299}$/;
const ID_REGEX = /^[a-f0-9]{24}$/;
const TOKEN_REGEX = /^[A-Za-z0-9_-]{20,100}$/;

const startSchema = z.object({
  name: z.string().trim().min(2, "nameShort").max(120, "tooLong"),
  email: z.string().trim().max(160, "tooLong").pipe(z.email("email")),
  message: z.string().trim().min(1, "required").max(2000, "tooLong"),
});

export type StartChatInput = z.input<typeof startSchema>;

export interface StartChatSubmission extends BotSignals {
  input: StartChatInput;
  turnstileToken: string;
  locale: string;
  sourcePage: string;
}

function backendMessage(err: unknown): string {
  return err instanceof BackendError ? err.message : "generic";
}

export async function startChatAction(submission: StartChatSubmission): Promise<ActionResult<StartedChat | null>> {
  // A tripped bot check gets a quiet "nothing happened" — never a real chat.
  if (looksLikeBot(submission)) return ok(null);
  const parsed = startSchema.safeParse(submission.input);
  if (!parsed.success) return fail("invalid");

  try {
    const chat = await postPublic<StartedChat>(
      "/public/live-chat",
      {
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
        locale: hasLocale(routing.locales, submission.locale) ? submission.locale : undefined,
        sourcePage: PATH_REGEX.test(submission.sourcePage) ? submission.sourcePage : undefined,
      },
      submission.turnstileToken ? { "x-turnstile-token": submission.turnstileToken } : {},
    );
    return ok(chat);
  } catch (err) {
    return fail(backendMessage(err));
  }
}

function validRef(chatId: string, token: string): boolean {
  return ID_REGEX.test(chatId) && TOKEN_REGEX.test(token);
}

export async function readChatAction(
  chatId: string,
  token: string,
  since?: string,
): Promise<ActionResult<ChatThread>> {
  if (!validRef(chatId, token)) return fail("notFound");
  const query = since && !Number.isNaN(Date.parse(since)) ? `?since=${encodeURIComponent(since)}` : "";
  try {
    return ok(await getPublic<ChatThread>(`/public/live-chat/${chatId}${query}`, { "x-chat-token": token }));
  } catch (err) {
    if (err instanceof BackendError && err.status === 404) return fail("notFound");
    return fail(backendMessage(err));
  }
}

export async function sendChatAction(chatId: string, token: string, text: string): Promise<ActionResult<null>> {
  if (!validRef(chatId, token)) return fail("notFound");
  const trimmed = text.trim().slice(0, 2000);
  if (!trimmed) return fail("invalid");
  try {
    await postPublic(`/public/live-chat/${chatId}/messages`, { text: trimmed }, { "x-chat-token": token });
    return ok(null);
  } catch (err) {
    if (err instanceof BackendError && err.status === 404) return fail("notFound");
    return fail(backendMessage(err));
  }
}
