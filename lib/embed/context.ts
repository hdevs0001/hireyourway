// Short-lived signed proof of which website framed the widget. It is issued by
// proxy.ts from the browser-supplied Referer and checked by the embed APIs, so
// no caller can simply claim an origin.
import crypto from "node:crypto";

export const EMBED_CONTEXT_PARAM = "ctx";
export const EMBED_CONTEXT_TTL_SECONDS = 60 * 30;

export interface EmbedContext {
  widgetId: string;
  companyId: string;
  origin: string;
}

function sign(payload: string): Buffer | null {
  const secret = process.env.EMBED_CONTEXT_SECRET || process.env.AUTH_SECRET;
  if (!secret) {
    console.error("[embed] Set AUTH_SECRET or EMBED_CONTEXT_SECRET.");
    return null;
  }
  // The label keeps these signatures distinct from other uses of the secret.
  return crypto
    .createHmac("sha256", secret)
    .update(`embed-context.v1.${payload}`)
    .digest();
}

/** Null when no secret is configured, so that everything fails closed. */
export function createEmbedContext(context: EmbedContext): string | null {
  const payload = Buffer.from(
    JSON.stringify({
      ...context,
      exp: Math.floor(Date.now() / 1000) + EMBED_CONTEXT_TTL_SECONDS,
    }),
  ).toString("base64url");
  const signature = sign(payload);
  return signature && `${payload}.${signature.toString("base64url")}`;
}

/** The context, only if it is authentic, unexpired and for this widget. */
export function verifyEmbedContext(
  token: unknown,
  widgetId: string,
): EmbedContext | null {
  if (typeof token !== "string" || token.length > 2048) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  const expected = sign(payload);
  const actual = Buffer.from(signature, "base64url");
  if (
    !expected ||
    actual.length !== expected.length ||
    !crypto.timingSafeEqual(actual, expected)
  ) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (
      data.widgetId !== widgetId ||
      typeof data.companyId !== "string" ||
      typeof data.origin !== "string" ||
      !(data.exp > Date.now() / 1000)
    ) {
      return null;
    }
    return { widgetId, companyId: data.companyId, origin: data.origin };
  } catch {
    return null;
  }
}
