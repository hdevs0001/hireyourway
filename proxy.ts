import { NextRequest, NextResponse } from "next/server";
import { allowedOrigins } from "@/lib/embed/origin";
import { prisma } from "@/lib/prisma";

/**
 * Makes the browser refuse to frame the applicant pages on websites that are not
 * on the widget's allowlist. The API checks only see what the URL claims; this
 * is what stops another site from embedding the widget.
 */
export async function proxy(request: NextRequest) {
  const widgetId = request.nextUrl.searchParams.get("widgetId");
  let origins: string[] = [];

  if (widgetId) {
    try {
      const widget = await prisma.widget.findUnique({
        where: { widgetId },
        select: { isActive: true, allowedDomains: true },
      });
      if (widget?.isActive) origins = allowedOrigins(widget.allowedDomains);
    } catch (error) {
      // Fail closed: only this app may frame the page.
      console.error("[embed-proxy]", error);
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
