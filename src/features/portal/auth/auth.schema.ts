import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 8;

/** Field errors are message keys under `Portal.errors`. */
export const registerSchema = z
  .object({
    companyName: z.string().trim().min(1, "required").max(160, "tooLong"),
    firstName: z.string().trim().min(1, "required").max(80, "tooLong"),
    lastName: z.string().trim().min(1, "required").max(80, "tooLong"),
    email: z.string().trim().max(160, "tooLong").pipe(z.email("email")),
    phone: z.string().trim().min(5, "phone").max(40, "tooLong"),
    country: z.string().regex(/^[A-Z]{2}$/, "country"),
    password: z.string().min(MIN_PASSWORD_LENGTH, "passwordShort").max(128, "tooLong"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, { message: "passwordsDiffer", path: ["confirmPassword"] });

export type RegisterInput = z.input<typeof registerSchema>;

export const resetSchema = z.object({
  email: z.string().trim().pipe(z.email("email")),
  code: z.string().trim().regex(/^\d{6}$/, "code"),
  password: z.string().min(MIN_PASSWORD_LENGTH, "passwordShort").max(128, "tooLong"),
});
