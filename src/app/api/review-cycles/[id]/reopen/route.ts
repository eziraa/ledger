import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { reopenCycleSchema } from "@/features/review-cycles/schemas";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("cycle.manage")) return apiErrors.forbidden();

  const { id } = await params;
  const before = await prisma.reviewCycle.findUnique({ where: { id } });
  if (!before) return apiErrors.notFound();
  if (before.status !== "CLOSED") {
    return apiErrors.conflict(
      `Cannot reopen a cycle in ${before.status} status.`,
    );
  }

  const parsed = reopenCycleSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const cycle = await prisma.reviewCycle.update({
    where: { id },
    data: {
      status: "OPEN",
      reopenedReason: parsed.data.reason,
      reopenedAt: new Date(),
    },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "reviewCycle.reopen",
    entityType: "ReviewCycle",
    entityId: cycle.id,
    before,
    after: cycle,
    reason: parsed.data.reason,
  });

  return NextResponse.json(cycle);
}
