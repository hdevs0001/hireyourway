import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "./password";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
  password: z.string().min(1).max(200),
});

/** Returns the user for valid, active HR credentials; otherwise null. */
export async function authorizeHr(input: unknown) {
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) return null;

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      passwordHash: true,
      company: {
        select: { owner: { select: { role: true, isActive: true } } },
      },
    },
  });

  const valid = await verifyPassword(
    parsed.data.password,
    user?.passwordHash ?? null,
  );
  const owner = user?.company?.owner;

  if (
    !valid ||
    !user ||
    user.role !== "HR" ||
    !user.isActive ||
    !owner ||
    owner.role !== "ADMIN" ||
    !owner.isActive
  ) {
    return null;
  }

  // Never hand the hash (or anything else) to Auth.js.
  return { id: user.id, name: user.name, email: user.email };
}
