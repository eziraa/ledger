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
  if (!ctx.permissions.has("evaluation.publish")) return apiErrors.forbidden();

  const { id } = await params;
  const before = await prisma.evaluation.findUnique({ where: { id } });
  if (!before) return apiErrors.notFound();
  if (before.status !== "HR_APPROVED") {
    return apiErrors.conflict("Only an HR-approved review can be published.");
  }

  const evaluation = await prisma.evaluation.update({
    where: { id },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
      publishedById: ctx.userId,
    },
  });

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.publish",
    entityType: "Evaluation",
    entityId: id,
    before,
    after: evaluation,
  });

  return NextResponse.json(evaluation);
}
