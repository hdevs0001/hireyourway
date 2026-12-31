import { NextResponse } from "next/server";
import { apiError, withApiErrors } from "@/lib/auth/api";
import { requireCompanyOwner } from "@/lib/auth/principal";
import { prisma } from "@/lib/prisma";
import { normalizeDomainList } from "@/lib/widgets/domains";
import { toWidgetRecord, widgetSelect } from "@/lib/widgets/record";
import { updateWidgetSchema } from "@/lib/widgets/schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();
    const { id } = await params;

    const parsed = updateWidgetSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
    }
    const { widgetName, isActive, allowedDomains, expectedDomains } = parsed.data;

    return prisma.$transaction(async (tx) => {
      // Locks the row, so two edits of the allowlist cannot overwrite each
      // other. Matching on the company makes foreign widgets look missing.
      const [current] = await tx.$queryRaw<{ allowedDomains: string[] | null }[]>`
        SELECT "allowedDomains" FROM "Widget"
        WHERE "id" = ${id} AND "companyId" = ${companyId}
        FOR UPDATE`;
      if (!current) return apiError("Widget not found.", 404);

      let domains: string[] | undefined;
      if (allowedDomains) {
        const stored = current.allowedDomains ?? [];
        if (
          expectedDomains &&
          JSON.stringify(expectedDomains) !== JSON.stringify(stored)
        ) {
          return apiError(
            "The domain list changed in another window. Refresh and try again.",
            409,
          );
        }
        const result = normalizeDomainList(allowedDomains, stored);
        if (result.domains === undefined) return apiError(result.error, 400);
        domains = result.domains;
      }

      const widget = await tx.widget.update({
        where: { id, companyId },
        data: { widgetName, isActive, allowedDomains: domains },
        select: widgetSelect,
      });
      return NextResponse.json(toWidgetRecord(widget));
    });
  });
}
