import "server-only";
import type { Prisma } from "@/generated/prisma/client";

export class AssignmentError extends Error {
  constructor(
    public status: 400 | 404 | 409,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Throws unless the widget belongs to the company and is active. The row lock
 * stops it being switched off before the transaction commits.
 */
export async function requireAssignableWidget(
  tx: Prisma.TransactionClient,
  companyId: string,
  widgetId: string,
) {
  const [widget] = await tx.$queryRaw<{ isActive: boolean }[]>`
    SELECT "isActive" FROM "Widget"
    WHERE "id" = ${widgetId} AND "companyId" = ${companyId}
    FOR SHARE`;
  // Another company's widget looks the same as one that does not exist.
  if (!widget) throw new AssignmentError(400, "Widget not found.");
  if (!widget.isActive) {
    throw new AssignmentError(
      400,
      "That widget is inactive. Choose an active widget.",
    );
  }
}

/**
 * Points a job at a widget. Each application records the widget it came through,
 * so a job may only end up on a widget that matches all of its applications.
 * The caller must already hold a FOR UPDATE lock on the company's job row.
 */
export async function assignJobWidget(
  tx: Prisma.TransactionClient,
  companyId: string,
  jobId: string,
  widgetId: string,
) {
  const current = await tx.widgetJob.findUnique({
    where: { jobId },
    select: { widgetId: true },
  });
  if (current?.widgetId === widgetId) return;

  await requireAssignableWidget(tx, companyId, widgetId);

  const conflicting = await tx.application.count({
    where: { jobId, widgetId: { not: widgetId } },
  });
  if (conflicting) {
    throw new AssignmentError(
      409,
      current
        ? "This job already has applications, so it cannot move to another widget. No changes were saved."
        : "This job has applications from a different widget, so it cannot be assigned to this one. No changes were saved.",
    );
  }

  await tx.widgetJob.upsert({
    where: { jobId },
    create: { jobId, widgetId },
    update: { widgetId },
  });
}
