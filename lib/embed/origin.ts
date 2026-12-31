// Pure origin rules for widget allowlists: no I/O.

/** "https://Example.com:443/careers" -> "https://example.com"; null if unusable. */
export function normalizeOrigin(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(
      trimmed.includes("://") ? trimmed : `https://${trimmed}`,
    );
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    // Rejects wildcards, and characters that could break out of a CSP header.
    if (!/^(\[[0-9a-f:.]+\]|[a-z0-9._-]+)$/.test(url.hostname)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** The usable entries of a widget's allowedDomains. */
export function allowedOrigins(allowedDomains: readonly string[]): string[] {
  return allowedDomains.flatMap((entry) => normalizeOrigin(entry) ?? []);
}

/** Exact scheme + host + port match. An empty or invalid list allows nothing. */
export function isAllowedOrigin(
  origin: string | null | undefined,
  allowedDomains: readonly string[],
): boolean {
  if (!origin?.includes("://")) return false;
  const normalized = normalizeOrigin(origin);
  return !!normalized && allowedOrigins(allowedDomains).includes(normalized);
}
