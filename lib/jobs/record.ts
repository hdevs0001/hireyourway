import type { JobRecord } from "@/types/dashboard";

/** The only columns that may leave the server, scoped to this company. */
export function jobSelect(companyId: string) {
  return {
    id: true,
    title: true,
    description: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
    widgetJobs: {
      where: { widget: { companyId } },
      select: {
        widget: { select: { id: true, widgetName: true, isActive: true } },
      },
    },
    _count: { select: { applications: { where: { companyId } } } },
  } as const;
}

export function toJobRecord(job: {
  id: string;
  title: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  widgetJobs: {
    widget: { id: string; widgetName: string | null; isActive: boolean };
  }[];
  _count: { applications: number };
}): JobRecord {
  const { _count, widgetJobs, createdAt, updatedAt, ...rest } = job;
  const widget = widgetJobs[0]?.widget;
  return {
    ...rest,
    widgetId: widget?.id ?? null,
    widgetName: widget?.widgetName ?? null,
    widgetIsActive: widget?.isActive ?? null,
    applicationCount: _count.applications,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}
