import "server-only";
import { CredentialsSignin } from "next-auth";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "./password";
import { clientIp, loginLimits, withinLimits } from "./rate-limit";
import { loginSchema } from "./schema";

export class DisabledAccount extends CredentialsSignin {
  code = "disabled";
}

export class RateLimited extends CredentialsSignin {
  code = "rate_limited";
}

/** Returns the user for valid company-owner credentials; otherwise null. */
export async function authorizeOwner(
  input: Record<string, unknown>,
  request: Request,
) {
  const parsed = loginSchema.safeParse({
    ...input,
    remember: input.remember === "true",
  });
  if (!parsed.success) return null;
  const { email, password, remember } = parsed.data;
  const ip = clientIp(request.headers);
  if (!(await withinLimits(loginLimits("owner", email, ip)))) {
    throw new RateLimited();
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      passwordHash: true,
    },
  });

  // Always run bcrypt, so timing does not reveal whether the email exists.
  const valid = await verifyPassword(password, user?.passwordHash ?? null);
  if (!valid || !user || user.role !== "ADMIN") return null;
  // Only said to someone who already proved they know the password.
  if (!user.isActive) throw new DisabledAccount();

  return { id: user.id, name: user.name, email: user.email, remember };
}
