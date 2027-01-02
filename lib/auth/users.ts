import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Case-insensitive email match. Raw SQL on purpose: Prisma's insensitive mode
 * uses ILIKE, where "_" in an address can act as a wildcard.
 */
export function findUsersByEmail(email: string) {
  return prisma.$queryRaw<
    { id: string; role: "ADMIN" | "HR"; isActive: boolean }[]
  >`SELECT id, role::text AS role, "isActive" FROM users WHERE lower(email) = ${email.trim().toLowerCase()}`;
}
