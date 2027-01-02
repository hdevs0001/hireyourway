import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { redis } from "@/lib/redisclient/redis";

const TTL_SECONDS = 24 * 60 * 60;

export interface PendingSignup {
  name: string;
  email: string;
  passwordHash: string;
}

// Only a hash of the token is stored, so a Redis leak exposes no usable link.
const keyFor = (token: string) =>
  `pending-signup:${createHash("sha256").update(token).digest("hex")}`;

export const readPendingSignup = (token: string) =>
  redis.get<PendingSignup>(keyFor(token));

export const deletePendingSignup = (token: string) => redis.del(keyFor(token));

/** Holds the signup in Redis and emails the link. No User row exists yet. */
export async function startVerification(pending: PendingSignup) {
  const siteUrl =
    process.env.AUTH_URL ??
    (process.env.NODE_ENV === "production" ? null : "http://localhost:3000");
  // Never built from the Host header, which a caller can forge.
  if (!siteUrl) throw new Error("AUTH_URL is not set");

  const token = randomBytes(32).toString("base64url");
  await redis.set(keyFor(token), pending, { ex: TTL_SECONDS });
  const link = new URL(`/verify-email?token=${token}`, siteUrl).toString();
  await sendVerificationEmail(pending.email, link);
}

async function sendVerificationEmail(to: string, link: string) {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY or EMAIL_FROM is not set");
    }
    console.log(`[dev] verification link for ${to}: ${link}`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to,
      subject: "Confirm your HireYourWay account",
      // No user-supplied text, so this cannot be used to send spam.
      text: `Confirm your email to finish creating your account:\n\n${link}\n\nThe link expires in 24 hours. If you did not sign up, ignore this email.`,
    }),
  });
  if (!response.ok) throw new Error(`Email failed: ${response.status}`);
}
