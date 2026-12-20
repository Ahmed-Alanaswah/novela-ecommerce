import { z } from "zod";

/** Messages are i18n keys, translated where they are rendered. */
const signUpSchema = z
  .object({
    firstName: z.string().trim().min(1, { error: "validation.required" }).max(60),
    lastName: z.string().trim().min(1, { error: "validation.required" }).max(60),
    email: z.string().trim().min(1, { error: "validation.required" }).pipe(z.email({ error: "validation.email" })),
    password: z
      .string()
      .min(8, { error: "validation.passwordMin" })
      .regex(/[!@#$%^&*()_+{}|[\]\\:";'<>?,./-]/, { error: "validation.passwordSpecial" }),
    confirmPassword: z.string().min(1, { error: "validation.required" }),
  })
  .refine((input) => input.password === input.confirmPassword, {
    error: "validation.passwordsMatch",
    path: ["confirmPassword"],
  });

type signUpType = z.infer<typeof signUpSchema>;

export { signUpSchema, type signUpType };
