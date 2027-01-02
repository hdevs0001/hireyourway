"use server";

import { headers } from "next/headers";
import { AuthError, CredentialsSignin } from "next-auth";
import { hashPassword } from "@/lib/auth/password";
import { HR_PROVIDER, OWNER_PROVIDER } from "@/lib/auth/policy";
import {
  loginSchema,
  signupSchema,
  type LoginValues,
  type SignupValues,
} from "@/lib/auth/schema";
import { clientIp, withinLimits } from "@/lib/auth/rate-limit";
import { verifyPassword } from "@/lib/auth/password";
import {
  deletePendingSignup,
  readPendingSignup,
  startVerification,
} from "@/lib/auth/verification";
import { findUsersByEmail } from "@/lib/auth/users";
import { prisma } from "@/lib/prisma";
import { auth, signIn, signOut } from "./auth";

// Only allow same-site relative paths, so a client can't turn this action into
// an open redirect (e.g. "https://evil.com" or "//evil.com").
function safeRedirect(path: string | undefined, fallback: string) {
  return path && path.startsWith("/") && !/^\/[\/\\]/.test(path)
    ? path
    : fallback;
}

// /auth/continue decides between onboarding and dashboard from the database.
export async function dashboardSignIn(
  redirectTo: string = "/auth/continue",
  provider: "google" | "github" = "google",
) {
  // If an old session still exists, Auth.js treats the new OAuth login as
  // "already signed in" and LINKS the new account to the old user.
  // Clear it first so every sign-in starts clean.
  const existing = await auth();
  if (existing) {
    await signOut({ redirect: false });
  }

  // Arguments come from the browser, so never pass them through unchecked.
  await signIn(provider === "github" ? "github" : "google", {
    redirectTo: safeRedirect(redirectTo, "/auth/continue"),
  });
}

type Result = { ok: true } | { ok: false; message: string };

const UNAVAILABLE = "Sign-in is unavailable right now. Please try again.";
const DUPLICATE = "An account with this email already exists. Please log in.";
const TOO_MANY = "Too many attempts. Please wait a while and try again.";

export async function ownerSignUp(input: SignupValues): Promise<Result> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }
  const { name, email, password } = parsed.data;

  const ip = clientIp(await headers());
  const allowed = await withinLimits(
    [
      ["signup-ip", ip, 5, 3600],
      // Also stops the form being used to flood someone's inbox.
      ["signup-email", email, 3, 3600],
    ],
    "deny",
  );
  if (!allowed) return { ok: false, message: TOO_MANY };

  try {
    if ((await findUsersByEmail(email)).length) {
      return { ok: false, message: DUPLICATE };
    }
    // The User row is created only once the address is proven.
    await startVerification({
      name,
      email,
      passwordHash: await hashPassword(password),
    });
    return { ok: true };
  } catch (error) {
    console.error("[signup] failed:", error);
    return {
      ok: false,
      message: "Could not create your account. Please try again.",
    };
  }
}

/**
 * Finishes a signup. Needs the link AND the password, so opening a link that
 * someone else requested cannot activate an account with their password.
 */
export async function verifySignup(
  token: string,
  password: string,
): Promise<Result> {
  const expired = {
    ok: false as const,
    message: "This link is invalid or has expired. Please sign up again.",
  };
  if (typeof token !== "string" || typeof password !== "string") return expired;
  if (!password || password.length > 200) {
    return { ok: false, message: "Please enter your password." };
  }

  const ip = clientIp(await headers());
  if (
    !(await withinLimits(
      [
        ["verify-ip", ip, 20, 600],
        ["verify-token", token, 5, 600],
      ],
      "deny",
    ))
  ) {
    return { ok: false, message: TOO_MANY };
  }

  try {
    const pending = await readPendingSignup(token);
    if (!pending) return expired;
    if (!(await verifyPassword(password, pending.passwordHash))) {
      return { ok: false, message: "That password does not match." };
    }
    if ((await findUsersByEmail(pending.email)).length) {
      return { ok: false, message: DUPLICATE };
    }
    await prisma.user.create({
      data: {
        ...pending,
        emailVerified: new Date(),
        role: "ADMIN",
        isActive: true,
      },
      select: { id: true },
    });
    await deletePendingSignup(token);
    return { ok: true };
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") {
      return { ok: false, message: DUPLICATE };
    }
    console.error("[verify] failed:", error);
    return { ok: false, message: "Could not verify. Please try again." };
  }
}

export async function ownerSignIn(input: LoginValues): Promise<Result> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Invalid email or password." };
  }
  const { email, password, remember } = parsed.data;

  try {
    await signIn(OWNER_PROVIDER, {
      email,
      password,
      remember: String(remember),
      redirect: false,
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      return {
        ok: false,
        message:
          error.code === "disabled"
            ? "This account is disabled."
            : error.code === "rate_limited"
              ? TOO_MANY
              : "Invalid email or password.",
      };
    }
    if (error instanceof AuthError) return { ok: false, message: UNAVAILABLE };
    throw error;
  }
}

// Returns instead of redirecting so the form can show a toast on failure.
export async function hrSignIn(
  email: string,
  password: string,
): Promise<{ ok: boolean; message?: string }> {
  try {
    await signIn(HR_PROVIDER, { email, password, redirect: false });
    return { ok: true };
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === "rate_limited") {
      return { ok: false, message: TOO_MANY };
    }
    if (error instanceof AuthError) return { ok: false };
    throw error;
  }
}

export async function dashboardSignOut(redirectTo: string = "/") {
  await signOut({
    redirectTo: safeRedirect(redirectTo, "/"),
  });
}
