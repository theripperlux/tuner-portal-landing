"use server";

import { hasLocale } from "next-intl";

import { routing } from "@/i18n/routing";
import { postPublic, BackendError } from "@/lib/backend";
import { looksLikeBot, type BotSignals } from "@/lib/bot-guard";
import { ok, fail, type ActionResult } from "@/lib/action-result";

import { leadSchema, type LeadInput } from "./lead.schema";

export interface LeadSubmission extends BotSignals {
  input: LeadInput;
  turnstileToken: string;
  locale: string;
  sourcePage: string;
  utm: { source: string; medium: string; campaign: string };
}

const UTM_REGEX = /^[A-Za-z0-9\-._~ +]{0,100}$/;
const PATH_REGEX = /^\/[A-Za-z0-9\-._~/%]{0,299}$/;

function utmValue(value: string): string | undefined {
  const trimmed = value.trim().slice(0, 100);
  return trimmed && UTM_REGEX.test(trimmed) ? trimmed : undefined;
}

export async function submitLeadAction(submission: LeadSubmission): Promise<ActionResult<null>> {
  if (looksLikeBot(submission)) return ok(null);

  const parsed = leadSchema.safeParse(submission.input);
  if (!parsed.success) return fail("invalid");
  const lead = parsed.data;

  try {
    await postPublic(
      "/public/leads",
      {
        topic: lead.topic,
        name: lead.name,
        email: lead.email,
        company: lead.company || undefined,
        phone: lead.phone || undefined,
        message: lead.message,
        locale: hasLocale(routing.locales, submission.locale) ? submission.locale : undefined,
        sourcePage: PATH_REGEX.test(submission.sourcePage) ? submission.sourcePage : undefined,
        utmSource: utmValue(submission.utm.source),
        utmMedium: utmValue(submission.utm.medium),
        utmCampaign: utmValue(submission.utm.campaign),
      },
      submission.turnstileToken ? { "x-turnstile-token": submission.turnstileToken } : {},
    );
    return ok(null);
  } catch (err) {
    return fail(err instanceof BackendError ? err.message : "generic");
  }
}
