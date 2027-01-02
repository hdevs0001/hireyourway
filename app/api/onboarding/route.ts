// what check to do before starting the post request for the onboarding .
/*
1. CHECK FOR THE AUTH(IF USER IS LOGIN OR NOT ), IF NOT FORWARD USER TO THE LOGIN PAGE.
2. CHECK FOR THE USER , IS THE COMPANY ALREADY REGISNED -> IF YES FORWARD TO DASHBOARD ELSE TO ONBOARDING PAGE.

3. DATA TO BE SEND TO THE COMPANY TABLE -> REQUIREMENTS ARE 
companyName string
email string (take from the session auth)
address string

*/

// app/api/onboarding/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDashboardPrincipal } from "@/lib/auth/principal";
import { prisma } from "@/lib/prisma"; // adjust to your prisma client path

const onboardingSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters")
    .max(120, "Company name is too long"),
  address: z
    .string()
    .trim()
    .min(5, "Address must be at least 5 characters")
    .max(300, "Address is too long"),
});

class AlreadyOnboardedError extends Error {}

export async function POST(request: Request) {
  // 1. AUTH CHECK: user must be logged in (otherwise client redirects to /login)
  const principal = await getDashboardPrincipal();
  if (!principal) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // HR accounts belong to a company already and can never create one.
  if (principal.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  // Ownership (Company.ownerUserId) already means onboarding is done.
  if (principal.companyId) {
    return NextResponse.json({ alreadyOnboarded: true }, { status: 200 });
  }
  const email = principal.email.trim().toLowerCase();

  // 2. Validate body (email is taken from the session, never from the client)
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = onboardingSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }
  const { companyName, address } = parsed.data;

  try {
    // 3. Is the user already linked to a company?
    const user = await prisma.user.findUnique({
      where: { id: principal.id },
      select: { id: true, companyId: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.companyId) {
      return NextResponse.json({ alreadyOnboarded: true }, { status: 200 });
    }

    // 4. Create company + link user atomically
    const company = await prisma.$transaction(async (tx) => {
      const created = await tx.company.create({
        data: { companyName, email, address, ownerUserId: user.id },
      });

      // Only link if the user is STILL unlinked (guards against double submit)
      const linked = await tx.user.updateMany({
        where: { id: user.id, companyId: null, role: "ADMIN" },
        data: { companyId: created.id },
      });

      if (linked.count === 0) throw new AlreadyOnboardedError();
      return created;
    });

    return NextResponse.json(
      { success: true, companyId: company.id },
      { status: 201 },
    );
  } catch (error) {
    // P2002: a concurrent request already created this owner's company.
    const duplicateOwner =
      typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
    if (error instanceof AlreadyOnboardedError || duplicateOwner) {
      return NextResponse.json({ alreadyOnboarded: true }, { status: 200 });
    }
    console.error("[onboarding] failed:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
