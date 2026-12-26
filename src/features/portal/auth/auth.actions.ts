"use server";

import { z } from "zod";

import { fail, ok, type ActionResult } from "@/lib/action-result";
import { looksLikeBot, type BotSignals } from "@/lib/bot-guard";

import { PortalApiError, portalPublicPost } from "../api";
import { registerSchema, resetSchema, type RegisterInput } from "./auth.schema";

function failure<T>(err: unknown): ActionResult<T> {
  return fail(err instanceof PortalApiError ? err.message : "generic");
}

interface RegisterSubmission extends BotSignals {
  input: RegisterInput;
  turnstileToken: string;
}

/**
 * Creates an API-only tenant (no domain) and its admin login. A tripped bot
 * check gets `botSuspected` so the form doesn't try to sign in.
 */
export async function registerAction(submission: RegisterSubmission): Promise<ActionResult<{ created: boolean }>> {
  if (looksLikeBot(submission)) return ok({ created: false });
  const parsed = registerSchema.safeParse(submission.input);
  if (!parsed.success) return fail("invalid");
  const data = parsed.data;
  try {
    await portalPublicPost(
      "/auth/portal/register",
      {
        companyName: data.companyName,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        country: data.country,
        password: data.password,
      },
      submission.turnstileToken ? { "x-turnstile-token": submission.turnstileToken } : {},
    );
    return ok({ created: true });
  } catch (err) {
    return failure(err);
  }
}

/** Answers the same whether or not the email exists. */
export async function forgotPasswordAction(email: string): Promise<ActionResult<null>> {
  const parsed = z.string().trim().pipe(z.email()).safeParse(email);
  if (!parsed.success) return fail("invalid");
  try {
    await portalPublicPost("/auth/portal/forgot-password", { email: parsed.data });
    return ok(null);
  } catch (err) {
    return failure(err);
  }
}

export async function resetPasswordAction(input: {
  email: string;
  code: string;
  password: string;
}): Promise<ActionResult<null>> {
  const parsed = resetSchema.safeParse(input);
  if (!parsed.success) return fail("invalid");
  try {
    await portalPublicPost("/auth/portal/reset-password", parsed.data);
    return ok(null);
  } catch (err) {
    return failure(err);
  }
}
