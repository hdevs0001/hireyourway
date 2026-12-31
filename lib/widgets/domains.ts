import { allowedOrigins, normalizeOrigin, parseDomainInput } from "@/lib/embed/origin";

/**
 * Normalizes a replacement allowlist. Entries already stored stay acceptable,
 * so that an old entry never blocks the owner from editing the others.
 */
export function normalizeDomainList(
  next: readonly string[],
  stored: readonly string[],
): { domains: string[]; error?: never } | { domains?: never; error: string } {
  const known = new Set(allowedOrigins(stored));
  const domains: string[] = [];

  for (const entry of next) {
    const existing = normalizeOrigin(entry);
    const parsed =
      existing && known.has(existing)
        ? { origin: existing }
        : parseDomainInput(entry);
    if (parsed.origin === undefined) return { error: parsed.error };
    if (domains.includes(parsed.origin)) {
      return { error: `${parsed.origin} is listed twice.` };
    }
    domains.push(parsed.origin);
  }

  return { domains };
}
