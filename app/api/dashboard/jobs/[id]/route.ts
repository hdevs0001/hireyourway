import { NextResponse } from "next/server";
import { apiError, withApiErrors } from "@/lib/auth/api";
import { requireCompanyOwner } from "@/lib/auth/principal";
import { jobSelect, toJobRecord } from "@/lib/jobs/record";
import { updateJobSchema } from "@/lib/jobs/schema";
import { prisma } from "@/lib/prisma";

const notFound = () => apiError("Job not found.", 404);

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

    // The company is part of the write itself, never checked separately.
    const { count } = await prisma.job.updateMany({
      where: { id, companyId },
      data: parsed.data,
    });
    if (!count) return notFound();

    const job = await prisma.job.findFirst({
      where: { id, companyId },
      select: jobSelect(companyId),
    });
    return job ? NextResponse.json(toJobRecord(job)) : notFound();
  });
}
