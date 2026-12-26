"use server";

import { slugify } from "@/lib/domain";
import { postPublic, BackendError } from "@/lib/backend";
import { looksLikeBot, type BotSignals } from "@/lib/bot-guard";
import { ok, fail, type ActionResult } from "@/lib/action-result";

import { applySchema, type ApplyInput } from "./apply.schema";

export interface ApplySubmission extends BotSignals {
  input: ApplyInput;
  turnstileToken: string;
}

/**
 * Sends a tenant application to the backend. The internal company
 * identifier the backend needs is derived here and never shown; the backend
 * picks a free variant if it is taken.
 */
export async function submitApplicationAction(submission: ApplySubmission): Promise<ActionResult<null>> {
  if (looksLikeBot(submission)) return ok(null);

  const parsed = applySchema.safeParse(submission.input);
  if (!parsed.success) return fail("invalid");
  const data = parsed.data;

  const companySlug =
    slugify(data.companyName) || slugify(data.customerDomain.replace(/\./g, "-")) || "tenant";

  try {
    await postPublic(
      "/public/tenant-registration",
      {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        companyName: data.companyName,
        companySlug,
        // Empty = no own domain yet (sent as omitted).
        adminDomain: data.adminDomain || undefined,
        customerDomain: data.customerDomain || undefined,
        message: data.message || undefined,
      },
      submission.turnstileToken ? { "x-turnstile-token": submission.turnstileToken } : {},
    );
    return ok(null);
  } catch (err) {
    return fail(err instanceof BackendError ? err.message : "generic");
  }
}
