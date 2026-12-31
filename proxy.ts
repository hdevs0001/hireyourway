import { NextRequest, NextResponse } from "next/server";
import {
  createEmbedContext,
  EMBED_CONTEXT_PARAM,
  verifyEmbedContext,
} from "@/lib/embed/context";
import {
  allowedOrigins,
  isAllowedOrigin,
  normalizeOrigin,
} from "@/lib/embed/origin";
import { prisma } from "@/lib/prisma";

/**
 * Two jobs for the applicant pages:
 *  1. Make the browser refuse to frame them on websites that are not on the
 *     widget's allowlist (frame-ancestors).
 *  2. When an allowlisted website first loads the iframe, turn the browser's
 *     Referer into a signed context that the embed APIs require.
 */
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const widgetId = searchParams.get("widgetId");
  let widget: {
    isActive: boolean;
    allowedDomains: string[];
    companyId: string;
  } | null = null;

  if (widgetId) {
    try {
      widget = await prisma.widget.findUnique({
        where: { widgetId },
        select: { isActive: true, allowedDomains: true, companyId: true },
      });
    } catch (error) {
      console.error("[embed-proxy]", error);
    }
  }

  let origins = widget?.isActive ? allowedOrigins(widget.allowedDomains) : [];

  if (widgetId && widget && origins.length) {
    const context = verifyEmbedContext(
      searchParams.get(EMBED_CONTEXT_PARAM),
      widgetId,
    );
    if (
      context?.companyId === widget.companyId &&
      origins.includes(context.origin)
    ) {
      // Only the website this context was issued to may frame the page.
      origins = [context.origin];
    } else if (
      request.method === "GET" &&
      pathname === "/embeddingwidget/job" &&
      // Absent in older browsers; anything but a frame load is refused.
      (request.headers.get("sec-fetch-dest") ?? "iframe") === "iframe"
    ) {
      const referer = request.headers.get("referer");
      if (isAllowedOrigin(referer, widget.allowedDomains)) {
        const token = createEmbedContext({
          widgetId,
          companyId: widget.companyId,
          origin: normalizeOrigin(referer!)!,
        });
        if (token) {
          const url = request.nextUrl.clone();
          url.searchParams.set(EMBED_CONTEXT_PARAM, token);
          const redirect = NextResponse.redirect(url);
          redirect.headers.set("Cache-Control", "no-store");
          return redirect;
        }
      }
    }
  }

  const response = NextResponse.next();
  response.headers.set(
    "Content-Security-Policy",
    `frame-ancestors ${["'self'", ...origins].join(" ")}`,
  );
  return response;
}

export const config = { matcher: "/embeddingwidget/:path*" };
