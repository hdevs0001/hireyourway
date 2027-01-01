import "server-only";
import { z } from "zod";
import { CandidateStatusEnum, type Prisma } from "@/generated/prisma/client";
import type { Candidate, ResumeRecord } from "@/types/dashboard";

export const candidateQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(200).optional(),
  status: z.enum(CandidateStatusEnum, "Unknown application status.").optional(),
  widgetId: z.string().max(100).optional(),
});

/** Empty parameters (`?status=`) mean "not set". */
export function parseCandidateQuery(url: string) {
  const entries = [...new URL(url).searchParams].filter(([, value]) => value);
  return candidateQuerySchema.safeParse(Object.fromEntries(entries));
}

export type CandidateQuery = z.infer<typeof candidateQuerySchema>;
export type ApplicationRow = Prisma.ApplicationGetPayload<{
  select: typeof applicationSelect;
}>;

/** One filter for both the page of rows and the total, so they always agree. */
export function applicationWhere(
  companyId: string,
  { search, status, widgetId }: CandidateQuery,
): Prisma.ApplicationWhereInput {
  // Prisma passes LIKE wildcards through: match % and _ as ordinary text.
  const term = search?.replace(/[\\%_]/g, "\\$&");
  return {
    companyId,
    ...(widgetId && { widgetId }),
    ...(status && { candidateStatus: status }),
    ...(term && {
      candidate: {
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { email: { contains: term, mode: "insensitive" } },
        ],
      },
    }),
  };
}

/** Applications that have a file to open. */
export const hasResume: Prisma.ApplicationWhereInput = {
  AND: [{ resumeUrl: { not: null } }, { resumeUrl: { not: "" } }],
};

/** The only columns read for the list. Resume URLs never leave the server. */
export const applicationSelect = {
  id: true,
  candidateStatus: true,
  resumeUrl: true,
  resumeFileName: true,
  createdAt: true,
  candidate: { select: { id: true, name: true, email: true, phone: true } },
  widget: { select: { id: true, widgetName: true } },
  job: { select: { id: true, title: true } },
} satisfies Prisma.ApplicationSelect;

export function toCandidateRow(row: ApplicationRow): Candidate {
  return {
    id: row.id,
    candidateId: row.candidate.id,
    name: row.candidate.name,
    email: row.candidate.email,
    phone: row.candidate.phone,
    status: row.candidateStatus,
    hasResume: Boolean(row.resumeUrl),
    widgetId: row.widget.id,
    widgetName: row.widget.widgetName,
    jobId: row.job.id,
    jobTitle: row.job.title,
    appliedAt: row.createdAt.toISOString(),
  };
}

export function toResumeRow(row: ApplicationRow): ResumeRecord {
  return {
    id: row.id,
    candidateName: row.candidate.name,
    email: row.candidate.email,
    status: row.candidateStatus,
    widgetName: row.widget.widgetName,
    jobTitle: row.job.title,
    fileName: row.resumeFileName,
    uploadedAt: row.createdAt.toISOString(),
  };
}
