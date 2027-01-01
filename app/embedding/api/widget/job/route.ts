import { connection, NextRequest, NextResponse } from "next/server";
import { authorizeEmbed } from "@/lib/embed/access";
import { EMBED_CONTEXT_PARAM } from "@/lib/embed/context";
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
  const context = req.nextUrl.searchParams.get(EMBED_CONTEXT_PARAM);

  try {
    if (!widgetId) return fail("widgetId is required", 400);

    const access = await authorizeEmbed(widgetId, context);
    if (!access.ok) return fail(access.message, access.status);

    const jobs = await prisma.job.findMany({
      where: {
        companyId: access.companyId,
        isActive: true,
        widgetJobs: { some: { widgetId: access.widgetPk } },
      },
      select: { id: true, title: true, description: true },
      orderBy: { createdAt: "desc" },
    });

    return reply({ success: true, jobs });
  } catch (err) {
    console.error("[widget/jobs] error:", err);
    return fail("Internal error", 500);
  }
}
