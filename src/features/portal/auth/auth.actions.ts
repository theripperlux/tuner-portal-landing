"use server";

import { z } from "zod";

import { fail, ok, type ActionResult } from "@/lib/action-result";

import { PortalApiError, portalPublicPost } from "../api";
import { resetSchema } from "./auth.schema";

function failure<T>(err: unknown): ActionResult<T> {
  return fail(err instanceof PortalApiError ? err.message : "generic");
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
