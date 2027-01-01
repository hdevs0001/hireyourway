import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeEmbed } from "@/lib/embed/access";
import { createCandidateSession } from "@/lib/candidatesession/file";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { widgetId, jobId, ctx } = body;
    if (typeof widgetId !== "string" || !widgetId) {
      return NextResponse.json(
        {
          success: false,
          message: "widgetId is false",
        },
        {
          status: 400,
        },
      );
    }

    const access = await authorizeEmbed(widgetId, ctx);
    if (!access.ok) {
      return NextResponse.json(
        { success: false, message: access.message },
        { status: access.status },
      );
    }

    if (typeof jobId !== "string" || !jobId) {
      return NextResponse.json(
        { success: false, message: "jobId is required" },
        { status: 400 },
      );
    }
    // Only a job assigned to this widget can be applied to through it.
    const job = await prisma.job.findFirst({
      where: {
        id: jobId,
        companyId: access.companyId,
        isActive: true,
        widgetJobs: { some: { widgetId: access.widgetPk } },
      },
      select: { id: true },
    });

    if (!job) {
      return NextResponse.json(
        { success: false, message: "Invalid job" },
        { status: 400 },
      );
    }

    const sessionId = await createCandidateSession({
      widgetId,
      companyId: access.companyId,
      jobId: job.id,
      parentOrigin: access.origin,
    });

    return NextResponse.json({ success: true, sessionId });
  } catch (err) {
    console.error("[widget/session] error:", err);
    return NextResponse.json(
      { success: false, message: "Internal error" },
      { status: 500 },
    );
  }
}
