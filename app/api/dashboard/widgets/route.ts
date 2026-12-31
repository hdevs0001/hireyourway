import { NextResponse } from "next/server";
import { apiError, withApiErrors } from "@/lib/auth/api";
import { requireCompanyOwner } from "@/lib/auth/principal";
import { prisma } from "@/lib/prisma";
import { toWidgetRecord, widgetSelect } from "@/lib/widgets/record";
import { createWidgetSchema } from "@/lib/widgets/schema";

export async function GET() {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();
    const widgets = await prisma.widget.findMany({
      where: { companyId },
      select: widgetSelect,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ widgets: widgets.map(toWidgetRecord) });
  });
}

export async function POST(request: Request) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();

    const parsed = createWidgetSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
    }

    // widgetId comes from the database default.
    const widget = await prisma.widget.create({
      data: {
        companyId,
        widgetName: parsed.data.widgetName,
        allowedDomains: [],
        isActive: true,
      },
      select: widgetSelect,
    });
    return NextResponse.json(toWidgetRecord(widget), { status: 201 });
  });
}
