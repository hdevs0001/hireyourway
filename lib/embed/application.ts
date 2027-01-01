import "server-only";
import type { CandidateSessionData } from "@/lib/candidatesession/file";
import { ApiError } from "@/lib/error/files";
import type { Prisma } from "@/generated/prisma/client";
import { isAllowedOrigin } from "./origin";

/**
 * Checks that a verified candidate session may still create an application, and
 * returns the widget's primary key. Inside a transaction the row locks stop the
 * widget, job or assignment being changed until the application is committed.
 */
export async function requireOpenApplication(
  db: Prisma.TransactionClient,
  session: CandidateSessionData & { candidateId: string },
): Promise<string> {
  const { widgetId, companyId, jobId, candidateId, parentOrigin } = session;

  const [row] = await db.$queryRaw<
    { widgetPk: string; allowedDomains: string[] | null }[]
  >`
    SELECT w."id" AS "widgetPk", w."allowedDomains"
    FROM "Widget" w
    JOIN "Job" j ON j."companyId" = w."companyId"
    JOIN "WidgetJob" wj ON wj."widgetId" = w."id" AND wj."jobId" = j."id"
    JOIN "Candidate" c ON c."companyId" = w."companyId"
    WHERE w."widgetId" = ${widgetId}
      AND w."companyId" = ${companyId}
      AND w."isActive"
      AND j."id" = ${jobId}
      AND j."isActive"
      AND c."id" = ${candidateId}
    FOR SHARE OF w, j, wj`;

  if (!row) {
    throw new ApiError(409, "This position is no longer accepting applications.");
  }
  if (!isAllowedOrigin(parentOrigin, row.allowedDomains ?? [])) {
    throw new ApiError(403, "This website is not allowed to use this widget.");
  }
  return row.widgetPk;
}
