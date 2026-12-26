import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 8;

/** Field errors are message keys under `Portal.errors`. */
export const resetSchema = z.object({
  email: z.string().trim().pipe(z.email("email")),
  code: z.string().trim().regex(/^\d{6}$/, "code"),
  password: z.string().min(MIN_PASSWORD_LENGTH, "passwordShort").max(128, "tooLong"),
});
