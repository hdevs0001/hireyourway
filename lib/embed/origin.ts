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

export type ParsedDomain =
  | { origin: string; error?: never }
  | { origin?: never; error: string };

/**
 * Validates a domain an owner typed. Stricter than normalizeOrigin, which also
 * has to read entries already stored in the database.
 */
export function parseDomainInput(value: string): ParsedDomain {
  const trimmed = value.trim();
  if (!trimmed) return { error: "Enter a domain." };
  if (trimmed.includes("*")) {
    return { error: "Wildcards are not supported. Add each domain separately." };
  }
  const scheme = /^([a-z][a-z0-9+.-]*):\/\//i.exec(trimmed)?.[1]?.toLowerCase();
  if (scheme && scheme !== "http" && scheme !== "https") {
    return { error: "Only http and https websites are supported." };
  }
  const invalid = { error: "Enter a valid domain, such as example.com." };
  // Without "://", only "host" or "host:port", optionally followed by a path.
  if (!scheme && !/^[^\s/:?#@]+(:\d+)?([/?#]|$)/.test(trimmed)) return invalid;
  if (/\s|\\/.test(trimmed)) return invalid;

  const origin = normalizeOrigin(trimmed);
  if (!origin) return invalid;
  const { hostname } = new URL(origin);
  // Only what a browser can enforce in frame-ancestors: no IPv6 or underscores.
  const usable =
    hostname === "localhost" || /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(hostname);
  return usable ? { origin } : invalid;
}
