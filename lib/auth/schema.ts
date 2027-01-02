// Shared by the forms (client) and the server actions, so rules cannot drift.
import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Please enter a valid email address.").max(255));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password.").max(200),
  remember: z.boolean(),
});

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(100, "Use 100 characters or fewer."),
  email,
  password: z
    .string()
    .min(8, "Use 8+ characters.")
    .max(200, "Use 200 characters or fewer."),
  terms: z.boolean().refine((value) => value, "Please accept the terms."),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type SignupValues = z.infer<typeof signupSchema>;
