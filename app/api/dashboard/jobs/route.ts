import { NextResponse } from "next/server";
import { apiError, withApiErrors } from "@/lib/auth/api";
import { requireCompanyOwner } from "@/lib/auth/principal";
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
    const { title, description, customPrompt = null } = parsed.data;

    const job = await prisma.job.create({
      data: { companyId, title, description, customPrompt, isActive: true },
      select: jobSelect(companyId),
    });
    return NextResponse.json(toJobRecord(job), { status: 201 });
  });
}
