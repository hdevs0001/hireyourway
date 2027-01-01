import { NextResponse } from "next/server";
import { apiError, withApiErrors } from "@/lib/auth/api";
import { requireCompanyOwner } from "@/lib/auth/principal";
import { AssignmentError, assignJobWidget } from "@/lib/jobs/assignment";
import { jobSelect, toJobRecord } from "@/lib/jobs/record";
import { updateJobSchema } from "@/lib/jobs/schema";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();
    const { id } = await params;

    const parsed = updateJobSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
    }

    const { widgetId, ...fields } = parsed.data;

    try {
      const job = await prisma.$transaction(async (tx) => {
        // Company-scoped, and locked so that no application can be committed
        // between the checks and the reassignment.
        const [owned] = await tx.$queryRaw<{ id: string }[]>`
          SELECT "id" FROM "Job"
          WHERE "id" = ${id} AND "companyId" = ${companyId}
          FOR UPDATE`;
        if (!owned) throw new AssignmentError(404, "Job not found.");

        if (widgetId) await assignJobWidget(tx, companyId, id, widgetId);

        return tx.job.update({
          where: { id },
          data: { ...fields, updatedAt: new Date() },
          select: jobSelect(companyId),
        });
      });
      return NextResponse.json(toJobRecord(job));
    } catch (error) {
      if (error instanceof AssignmentError) {
        return apiError(error.message, error.status);
      }
      throw error;
    }
  });
}
