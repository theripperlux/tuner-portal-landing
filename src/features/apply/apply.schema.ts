import { z } from "zod";

import { cleanHost, isValidHost } from "@/lib/domain";

/** Optional: empty = no own domain yet (the account signs in on this site). */
const host = z
  .string()
  .trim()
  .transform(cleanHost)
  .refine((v) => v === "" || isValidHost(v), "domain");

/**
 * Mirrors the backend `CreateTenantRegistrationDto` (the internal company
 * identifier is derived server-side and never shown). Error messages are
 * translation keys under `Form.errors`.
 */
export const applySchema = z
  .object({
    firstName: z.string().trim().min(1, "required").max(80, "tooLong"),
    lastName: z.string().trim().min(1, "required").max(80, "tooLong"),
    email: z.string().trim().max(160, "tooLong").pipe(z.email("email")),
    phone: z.string().trim().regex(/^[+0-9 ()\-./]{4,40}$/, "phone"),
    companyName: z.string().trim().min(1, "required").max(160, "tooLong"),
    adminDomain: host,
    customerDomain: host,
    message: z.string().trim().max(2000, "tooLong").optional().or(z.literal("")),
  })
  .superRefine((v, ctx) => {
    // Both addresses or none — the error goes on the one left empty.
    if (v.adminDomain && !v.customerDomain) {
      ctx.addIssue({ code: "custom", path: ["customerDomain"], message: "domainsBoth" });
    } else if (v.customerDomain && !v.adminDomain) {
      ctx.addIssue({ code: "custom", path: ["adminDomain"], message: "domainsBoth" });
    } else if (v.adminDomain && v.adminDomain === v.customerDomain) {
      ctx.addIssue({ code: "custom", path: ["customerDomain"], message: "domainsDiffer" });
    }
  });

export type ApplyInput = z.input<typeof applySchema>;

/** Fields per step of the 3-step form, for step-wise validation. */
export const APPLY_STEPS = [
  ["firstName", "lastName", "email", "phone"],
  ["companyName"],
  ["adminDomain", "customerDomain", "message"],
] as const satisfies readonly (readonly (keyof ApplyInput)[])[];
