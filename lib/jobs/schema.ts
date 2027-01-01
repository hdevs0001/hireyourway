// Shared by the API routes and the dashboard forms, so both apply the same rules.
import { z } from "zod";

export const JOB_LIMITS = {
  titleMin: 2,
  titleMax: 120,
  descriptionMin: 20,
  descriptionMax: 10_000,
} as const;

const title = z
  .string()
  .trim()
  .min(JOB_LIMITS.titleMin, "Enter a job title (at least 2 characters)")
  .max(JOB_LIMITS.titleMax, "Keep the title under 120 characters");

/**
 * Keeps the layout as typed, including the indentation of the first line. Only
 * blank lines at the start and whitespace at the end are dropped.
 */
const description = z
  .string()
  .transform((value) =>
    value.replace(/\r\n?/g, "\n").replace(/^(?:[^\S\n]*\n)+/, "").trimEnd(),
  )
  .pipe(
    z
      .string()
      // Indentation alone does not count towards the minimum.
      .refine(
        (value) => value.trim().length >= JOB_LIMITS.descriptionMin,
        "Describe the job in at least 20 characters",
      )
      .max(
        JOB_LIMITS.descriptionMax,
        "Keep the description under 10,000 characters",
      ),
  );

/** The internal Widget.id, never the public widgetId. */
const widgetId = z
  .string({ error: "Select a widget." })
  .min(1, "Select a widget.")
  .max(100, "Select a widget.");

export const jobFormSchema = z.object({ title, description, widgetId });
export type JobFormValues = z.infer<typeof jobFormSchema>;

/** A job without a widget must still be editable, so "" means "unchanged". */
export const jobEditFormSchema = z.object({
  title,
  description,
  widgetId: z.string(),
});

// Unknown keys (companyId, id, ...) are stripped by Zod.
export const createJobSchema = jobFormSchema;

export const updateJobSchema = z
  .object({
    title,
    description,
    widgetId,
    isActive: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Nothing to update.");
