import { connection, NextRequest, NextResponse } from "next/server";
import { isAllowedOrigin } from "@/lib/embed/origin";
import { prisma } from "@/lib/prisma";

function reply(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

const fail = (message: string, status: number) =>
  reply({ success: false, message }, status);

export async function GET(req: NextRequest) {
  // Never prerender: the job list must come fresh from the database.
  await connection();

  const widgetId = req.nextUrl.searchParams.get("widgetId");
  const parentOrigin = req.nextUrl.searchParams.get("parentOrigin");

  try {
    if (!widgetId) return fail("widgetId is required", 400);

    const widget = await prisma.widget.findUnique({
      where: { widgetId },
      select: { isActive: true, allowedDomains: true, companyId: true },
    });
    if (!widget || !widget.isActive) {
      return fail("Invalid or inactive widget", 404);
    }
    if (!isAllowedOrigin(parentOrigin, widget.allowedDomains)) {
      return fail("This website is not allowed to use this widget.", 403);
    }

    const jobs = await prisma.job.findMany({
      where: { companyId: widget.companyId, isActive: true },
      select: { id: true, title: true, description: true },
      orderBy: { createdAt: "desc" },
    });

    return reply({ success: true, jobs });
  } catch (err) {
    console.error("[widget/jobs] error:", err);
    return fail("Internal error", 500);
  }
}
