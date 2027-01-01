import { NextResponse } from "next/server";
import { apiError, withApiErrors } from "@/lib/auth/api";
import { requireCompanyOwner } from "@/lib/auth/principal";
import { AssignmentError, requireAssignableWidget } from "@/lib/jobs/assignment";
import { jobSelect, toJobRecord } from "@/lib/jobs/record";
import { createJobSchema } from "@/lib/jobs/schema";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();
    const jobs = await prisma.job.findMany({
      where: { companyId },
      select: jobSelect(companyId),
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ jobs: jobs.map(toJobRecord) });
  });
}

export async function POST(request: Request) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();

    const parsed = createJobSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
    }
    const { title, description, widgetId } = parsed.data;

    try {
      // One transaction: a job is never left without its widget.
      const job = await prisma.$transaction(async (tx) => {
        await requireAssignableWidget(tx, companyId, widgetId);
        const { id } = await tx.job.create({
          data: { companyId, title, description, isActive: true },
          select: { id: true },
        });
        await tx.widgetJob.create({ data: { jobId: id, widgetId } });
        return tx.job.findUniqueOrThrow({
          where: { id },
          select: jobSelect(companyId),
        });
      });
      return NextResponse.json(toJobRecord(job), { status: 201 });
    } catch (error) {
      if (error instanceof AssignmentError) {
        return apiError(error.message, error.status);
      }
      throw error;
    }
  });
}
