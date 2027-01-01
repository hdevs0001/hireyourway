import "server-only";
import { prisma } from "@/lib/prisma";
import { verifyEmbedContext } from "./context";
import { isAllowedOrigin } from "./origin";

/**
 * The gate for the public embed APIs: the widget must be active, and the signed
 * context must name a website that is on the allowlist right now.
 */
export async function authorizeEmbed(widgetId: string, token: unknown) {
  const widget = await prisma.widget.findUnique({
    where: { widgetId },
    select: {
      id: true,
      isActive: true,
      allowedDomains: true,
      companyId: true,
    },
  });
  if (!widget || !widget.isActive) {
    return { ok: false, status: 404, message: "Invalid or inactive widget" } as const;
  }

  const context = verifyEmbedContext(token, widgetId);
  if (
    !context ||
    context.companyId !== widget.companyId ||
    !isAllowedOrigin(context.origin, widget.allowedDomains)
  ) {
    return {
      ok: false,
      status: 403,
      message:
        "This website is not allowed to use this widget, or this window has expired. Reload the page and try again.",
    } as const;
  }

  return {
    ok: true,
    /** Internal Widget.id, for relations. */
    widgetPk: widget.id,
    companyId: widget.companyId,
    origin: context.origin,
  } as const;
}
