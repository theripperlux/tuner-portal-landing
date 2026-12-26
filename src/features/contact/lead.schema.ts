import { z } from "zod";

export const LEAD_TOPICS = ["sales", "demo", "customer-support", "partnership"] as const;
export type LeadTopic = (typeof LEAD_TOPICS)[number];

export function isLeadTopic(value: string): value is LeadTopic {
  return (LEAD_TOPICS as readonly string[]).includes(value);
}

/**
 * Mirrors the backend `CreateLeadDto`. Error messages are translation keys
 * under `Form.errors`, resolved by the form.
 */
export const leadSchema = z.object({
  topic: z.enum(LEAD_TOPICS, { message: "required" }),
  name: z.string().trim().min(2, "nameShort").max(120, "tooLong"),
  email: z.string().trim().max(160, "tooLong").pipe(z.email("email")),
  company: z.string().trim().max(160, "tooLong").optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9 ()\-./]{4,40}$/, "phone")
    .optional()
    .or(z.literal("")),
  message: z.string().trim().min(10, "messageShort").max(3000, "tooLong"),
});

export type LeadInput = z.infer<typeof leadSchema>;
