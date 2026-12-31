import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, withApiErrors } from "@/lib/auth/api";
import { hashPassword } from "@/lib/auth/password";
import { requireCompanyOwner } from "@/lib/auth/principal";
import { hrMemberSelect, toHrMember } from "@/lib/hr-team";
import { prisma } from "@/lib/prisma";

// Unknown keys (role, companyId, ownerUserId, ...) are stripped by Zod.
const createSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name").max(255),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address").max(255)),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    // bcrypt silently ignores everything after 72 bytes.
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Password is too long",
    ),
});

const duplicate = () => apiError("An account with this email already exists.", 409);

export async function GET() {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();
    const members = await prisma.user.findMany({
      where: { companyId, role: "HR" },
      select: hrMemberSelect,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(members.map(toHrMember));
  });
}

export async function POST(request: Request) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyOwner();

    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
    }
    const { name, email, password } = parsed.data;

    // Older OAuth rows may hold mixed-case addresses.
    const existing = await prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "users" WHERE lower("email") = ${email} LIMIT 1`;
    if (existing.length) return duplicate();

    try {
      // A single insert, so it is atomic without an explicit transaction.
      const member = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash: await hashPassword(password),
          role: "HR",
          isActive: true,
          companyId,
        },
        select: hrMemberSelect,
      });
      return NextResponse.json(toHrMember(member), { status: 201 });
    } catch (error) {
      // Unique violation: the same email was created concurrently.
      if ((error as { code?: string }).code === "P2002") return duplicate();
      throw error;
    }
  });
}
