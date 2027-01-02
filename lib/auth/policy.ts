// Pure authorization rules: no I/O, so they are easy to audit.
export const HR_PROVIDER = "hr-credentials";
export const OWNER_PROVIDER = "owner-credentials";
/** Every way a company owner may sign in. */
const OWNER_PROVIDERS = [OWNER_PROVIDER, "google", "github"];

export interface UserRecord {
  id: string;
  name: string | null;
  email: string | null;
  role: "ADMIN" | "HR";
  isActive: boolean;
  companyId: string | null;
  ownedCompany: { id: string } | null;
  company: { owner: { role: "ADMIN" | "HR"; isActive: boolean } } | null;
}

export interface DashboardPrincipal {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "HR";
  /** Company this user may act on. Null for an owner who has not onboarded. */
  companyId: string | null;
}

/**
 * Turns a database row plus the way the session was created into a principal.
 * Returns null when the session must not be honoured.
 */
export function toPrincipal(
  user: UserRecord | null,
  provider: string | undefined,
): DashboardPrincipal | null {
  if (!user || !user.isActive || !user.email) return null;

  const base = {
    id: user.id,
    name: user.name ?? user.email,
    email: user.email,
  };

  if (user.role === "HR") {
    // HR may only arrive through the password provider, never through OAuth.
    if (provider !== HR_PROVIDER) return null;
    const owner = user.company?.owner;
    if (!user.companyId || !owner || owner.role !== "ADMIN" || !owner.isActive) {
      return null;
    }
    return { ...base, role: "HR", companyId: user.companyId };
  }

  if (!provider || !OWNER_PROVIDERS.includes(provider)) return null;
  // Owner rights come from Company.ownerUserId, not from membership. A member
  // who owns nothing is inconsistent data: refuse rather than guess.
  if (!user.ownedCompany && user.companyId) return null;
  return { ...base, role: "ADMIN", companyId: user.ownedCompany?.id ?? null };
}

/** The one rule for where a signed-in dashboard user belongs. */
export function homeFor(principal: DashboardPrincipal) {
  if (principal.role === "HR") return "/hr/dashboard";
  return principal.companyId ? "/dashboard" : "/onboarding";
}
