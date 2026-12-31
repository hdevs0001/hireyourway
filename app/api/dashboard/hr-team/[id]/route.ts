import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, withApiErrors } from "@/lib/auth/api";
import { requireCompanyOwner } from "@/lib/auth/principal";
import { hrMemberSelect, toHrMember } from "@/lib/hr-team";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({ active: z.boolean() });

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();
    const { id } = await params;

    const parsed = updateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return apiError("`active` must be true or false.", 400);

    // Company and role are part of the write itself, so another company's
    // user (or an owner) can never be changed.
    const [member] = await prisma.user.updateManyAndReturn({
      where: { id, companyId, role: "HR" },
      data: { isActive: parsed.data.active },
      select: hrMemberSelect,
    });
    if (!member) return apiError("HR member not found.", 404);

    return NextResponse.json(toHrMember(member));
  });
}
