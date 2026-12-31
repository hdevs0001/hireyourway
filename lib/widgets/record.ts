import type { WidgetRecord } from "@/types/dashboard";

/** The only columns that may leave the server. */
export const widgetSelect = {
  id: true,
  widgetId: true,
  widgetName: true,
  allowedDomains: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

export function toWidgetRecord(widget: {
  id: string;
  widgetId: string;
  widgetName: string | null;
  allowedDomains: string[] | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): WidgetRecord {
  const { allowedDomains, createdAt, updatedAt, ...rest } = widget;
  return {
    ...rest,
    allowedDomains: allowedDomains ?? [],
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}
