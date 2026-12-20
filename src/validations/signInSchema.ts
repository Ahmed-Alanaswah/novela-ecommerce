import { z } from "zod";

/** Messages are i18n keys, translated where they are rendered. */
const signInSchema = z.object({
  email: z.string().trim().min(1, { error: "validation.required" }).pipe(z.email({ error: "validation.email" })),
  password: z.string().min(1, { error: "validation.required" }),
});

type signInType = z.infer<typeof signInSchema>;

export { signInSchema, type signInType };
