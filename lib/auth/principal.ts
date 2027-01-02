import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/DashAuth/auth";
import { prisma } from "@/lib/prisma";
import { homeFor, toPrincipal, type DashboardPrincipal } from "./policy";

export type { DashboardPrincipal };
export type CompanyPrincipal = DashboardPrincipal & { companyId: string };

export class AuthError extends Error {
  constructor(
    public status: 401 | 403,
    message = status === 401 ? "Authentication required." : "Access denied.",
  ) {
    super(message);
  }
}

/**
 * The signed-in dashboard user, re-read from the database on every call so that
 * deactivating an account takes effect on the very next request.
 */
export async function getDashboardPrincipal(): Promise<DashboardPrincipal | null> {
  // Request-time only: keeps Auth.js out of prerendering.
  await connection();
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      companyId: true,
      ownedCompany: { select: { id: true } },
      company: {
        select: { owner: { select: { role: true, isActive: true } } },
      },
    },
  });

  return toPrincipal(user, session.authProvider);
}

/** Where to send whoever is making this request, based on the database. */
export async function getAuthDestination() {
  const principal = await getDashboardPrincipal();
  if (principal) return homeFor(principal);
  // A session we refuse to honour gets an explanation, not a silent bounce.
  const session = await auth();
  return session?.user?.id ? "/login?error=AccountIssue" : "/login";
}

export async function requireAuthenticatedUser() {
  const principal = await getDashboardPrincipal();
  if (!principal) throw new AuthError(401);
  return principal;
}

/** Owner or HR of a company. Scope every query to the returned companyId. */
export async function requireCompanyAccess(): Promise<CompanyPrincipal> {
  const principal = await requireAuthenticatedUser();
  if (!principal.companyId) throw new AuthError(403);
  return { ...principal, companyId: principal.companyId };
}

/** Only the user named in Company.ownerUserId. */
export async function requireCompanyOwner(): Promise<CompanyPrincipal> {
  const principal = await requireCompanyAccess();
  if (principal.role !== "ADMIN") throw new AuthError(403);
  return principal;
}

/** Page and layout guard: redirects instead of throwing. */
export async function requireDashboardPage(
  area: "ADMIN" | "HR",
): Promise<CompanyPrincipal> {
  const principal = await getDashboardPrincipal();
  if (!principal) redirect("/login");
  if (principal.role !== area) redirect(homeFor(principal));
  if (!principal.companyId) redirect("/onboarding");
  return { ...principal, companyId: principal.companyId };
}
