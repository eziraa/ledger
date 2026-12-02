import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";

const CLOSABLE_FROM = ["OPEN", "IN_PROGRESS", "CLOSING"] as const;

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
  if (
    !CLOSABLE_FROM.includes(before.status as (typeof CLOSABLE_FROM)[number])
  ) {
    return apiErrors.conflict(
      `Cannot close a cycle in ${before.status} status.`,
    );
  }

  const cycle = await prisma.reviewCycle.update({
    where: { id },
    data: { status: "CLOSED" },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "reviewCycle.close",
    entityType: "ReviewCycle",
    entityId: cycle.id,
    before,
    after: cycle,
  });

  return NextResponse.json(cycle);
}
