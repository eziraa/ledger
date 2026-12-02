import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";

export async function POST(
  _request: NextRequest,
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
      `Cannot archive a cycle in ${before.status} status.`,
    );
  }

  const cycle = await prisma.reviewCycle.update({
    where: { id },
    data: { status: "ARCHIVED" },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "reviewCycle.archive",
    entityType: "ReviewCycle",
    entityId: cycle.id,
    before,
    after: cycle,
  });

  return NextResponse.json(cycle);
}
