import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { generateEvaluationsForCycle } from "@/features/review-cycles/generate-evaluations";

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
  if (before.status !== "DRAFT") {
    return apiErrors.conflict(
      `Cannot open a cycle in ${before.status} status.`,
    );
  }

  const cycle = await prisma.reviewCycle.update({
    where: { id },
    data: { status: "OPEN" },
  });
  const generation = await generateEvaluationsForCycle(id);

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "reviewCycle.open",
    entityType: "ReviewCycle",
    entityId: cycle.id,
    before,
    after: cycle,
    metadata: generation,
  });

  return NextResponse.json({ cycle, generation });
}
