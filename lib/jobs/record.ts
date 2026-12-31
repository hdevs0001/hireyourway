import type { JobRecord } from "@/types/dashboard";

/** The only columns that may leave the server, plus this company's applications. */
export function jobSelect(companyId: string) {
  return {
    id: true,
    title: true,
    description: true,
    customPrompt: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
    _count: { select: { applications: { where: { companyId } } } },
  } as const;
}

export function toJobRecord(job: {
  id: string;
  title: string;
  description: string;
  customPrompt: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  _count: { applications: number };
}): JobRecord {
  const { _count, createdAt, updatedAt, ...rest } = job;
  return {
    ...rest,
    applicationCount: _count.applications,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}
