// Shared by the API routes and the dashboard forms, so both apply the same rules.
import { z } from "zod";

export const JOB_LIMITS = {
  titleMin: 2,
  titleMax: 120,
  descriptionMin: 20,
  descriptionMax: 10_000,
  promptMax: 5_000,
} as const;

const title = z
  .string()
  .trim()
  .min(JOB_LIMITS.titleMin, "Enter a job title (at least 2 characters)")
  .max(JOB_LIMITS.titleMax, "Keep the title under 120 characters");

const description = z
  .string()
  .trim()
  .min(JOB_LIMITS.descriptionMin, "Describe the job in at least 20 characters")
  .max(JOB_LIMITS.descriptionMax, "Keep the description under 10,000 characters");

const prompt = z
  .string()
  .trim()
  .max(JOB_LIMITS.promptMax, "Keep the prompt under 5,000 characters");

/** Empty means "use the default", which is stored as null. */
const customPrompt = prompt.nullable().transform((value) => value || null);

export const jobFormSchema = z.object({ title, description, customPrompt: prompt });
export type JobFormValues = z.infer<typeof jobFormSchema>;

// Unknown keys (companyId, id, ...) are stripped by Zod.
export const createJobSchema = z.object({
  title,
  description,
  customPrompt: customPrompt.optional(),
});

export const updateJobSchema = z
  .object({
    title,
    description,
    customPrompt,
    isActive: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Nothing to update.");
