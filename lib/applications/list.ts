import "server-only";
import { NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { apiError } from "@/lib/auth/api";
import {
  applicationSelect,
  applicationWhere,
  parseCandidateQuery,
  type ApplicationRow,
} from "@/lib/candidates/query";
import { prisma } from "@/lib/prisma";
import type { Paginated } from "@/types/dashboard";

/**
 * One filtered page of a company's applications. `companyId` must come from the
 * authenticated principal. `extra` narrows the result and never replaces the
 * company scope.
 */
export async function listApplications<T>(
  request: Request,
  companyId: string,
  toRow: (row: ApplicationRow) => T,
  extra?: Prisma.ApplicationWhereInput,
) {
  const parsed = parseCandidateQuery(request.url);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return apiError(`Invalid ${String(issue?.path[0] ?? "query")}.`, 400);
  }
  const { page, limit, widgetId } = parsed.data;

  if (widgetId) {
    // Another company's widget looks the same as one that does not exist.
    const owned = await prisma.widget.count({
      where: { id: widgetId, companyId },
    });
    if (!owned) return apiError("Widget not found.", 404);
  }

  const scoped = applicationWhere(companyId, parsed.data);
  const where = extra ? { AND: [scoped, extra] } : scoped;
  const [rows, total] = await prisma.$transaction([
    prisma.application.findMany({
      where,
      select: applicationSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.application.count({ where }),
  ]);

  const body: Paginated<T> = { items: rows.map(toRow), total, page, limit };
  return NextResponse.json(body);
}
