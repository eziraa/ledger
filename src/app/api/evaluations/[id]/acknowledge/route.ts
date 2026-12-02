import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";

const ACKNOWLEDGEMENT_STATEMENT_VERSION = "v1";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("evaluation.read.own.published"))
    return apiErrors.forbidden();

  const { id } = await params;
  const evaluation = await prisma.evaluation.findUnique({
    where: { id },
    include: { acknowledgement: true },
  });
  if (!evaluation) return apiErrors.notFound();
  if (evaluation.employeeId !== ctx.employeeId) return apiErrors.forbidden();
  if (evaluation.status !== "PUBLISHED") {
    return apiErrors.conflict("Only a published review can be acknowledged.");
  }
  if (evaluation.acknowledgement) {
    return apiErrors.conflict("This review has already been acknowledged.");
  }

  const [acknowledgement] = await prisma.$transaction([
    prisma.acknowledgement.create({
      data: {
        evaluationId: id,
        employeeId: ctx.employeeId!,
        statementVersion: ACKNOWLEDGEMENT_STATEMENT_VERSION,
      },
    }),
    prisma.evaluation.update({
      where: { id },
      data: { status: "ACKNOWLEDGED" },
    }),
  ]);

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.acknowledge",
    entityType: "Evaluation",
    entityId: id,
  });

  return NextResponse.json(acknowledgement, { status: 201 });
}
