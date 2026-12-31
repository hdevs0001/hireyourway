// Shared by the API routes and the dashboard forms, so both apply the same rules.
import { z } from "zod";

export const WIDGET_LIMITS = { nameMax: 100, domainsMax: 50 } as const;

const widgetName = z
  .string()
  .trim()
  .min(1, "Enter a widget name.")
  .max(WIDGET_LIMITS.nameMax, "Keep the name to 100 characters or fewer.");

const domains = z.array(z.string().max(300, "That domain is too long."));

// Unknown keys (companyId, widgetId, ...) are stripped by Zod.
export const createWidgetSchema = z.object({ widgetName });

export const updateWidgetSchema = z
  .object({
    widgetName,
    isActive: z.boolean(),
    allowedDomains: domains.max(
      WIDGET_LIMITS.domainsMax,
      "A widget can have at most 50 domains.",
    ),
    /** The list the edit started from. A mismatch means it changed elsewhere. */
    expectedDomains: z.array(z.string()),
  })
  .partial()
  .refine(
    (data) =>
      data.widgetName !== undefined ||
      data.isActive !== undefined ||
      data.allowedDomains !== undefined,
    "Nothing to update.",
  );
