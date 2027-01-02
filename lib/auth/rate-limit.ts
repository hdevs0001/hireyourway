import "server-only";
import { createHash } from "node:crypto";
import { redis } from "@/lib/redisclient/redis";

/** Set by the hosting proxy (Vercel). Elsewhere, make sure yours overwrites it. */
export function clientIp(headers: Headers) {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

/** [name, value to count by, attempts allowed, window in seconds] */
export type Limit = [string, string, number, number];

/**
 * Fixed-window counters. Returns false once any limit is used up.
 * `onError` decides what happens when Redis is unreachable.
 */
export async function withinLimits(
  limits: Limit[],
  onError: "allow" | "deny" = "allow",
) {
  try {
    for (const [name, value, max, seconds] of limits) {
      // Hashed, so no email or IP address is stored in Redis.
      const id = createHash("sha256").update(value).digest("hex");
      const key = `rate:${name}:${id}`;
      const [, count] = await redis
        .multi()
        .set(key, 0, { ex: seconds, nx: true })
        .incr(key)
        .exec<[unknown, number]>();
      if (count > max) return false;
    }
    return true;
  } catch (error) {
    console.error("[rate-limit]", error);
    return onError === "allow";
  }
}

export function loginLimits(scope: string, email: string, ip: string): Limit[] {
  return [
    [`${scope}-ip`, ip, 30, 600],
    // Tight per address and visitor; loose per address, so a stranger cannot
    // easily lock the real owner out.
    [`${scope}-email-ip`, `${email}|${ip}`, 5, 600],
    [`${scope}-email`, email, 50, 3600],
  ];
}
