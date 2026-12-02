import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { interventionCreateSchema } from "@/features/evaluations/schemas";

function canSeeHrContent(ctx: {
  permissions: {
    has: (p: "evaluation.read.all" | "evaluation.write.hr") => boolean;
  };
}) {
  return (
    ctx.permissions.has("evaluation.read.all") ||
    ctx.permissions.has("evaluation.write.hr")
  );
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!canSeeHrContent(ctx)) return apiErrors.forbidden();

  const { id: evaluationId } = await params;
  const items = await prisma.operationalIntervention.findMany({
    where: { evaluationId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("evaluation.write.hr")) return apiErrors.forbidden();

  const { id: evaluationId } = await params;
  const evaluation = await prisma.evaluation.findUnique({
    where: { id: evaluationId },
  });
  if (!evaluation) return apiErrors.notFound();

  const parsed = interventionCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const intervention = await prisma.operationalIntervention.create({
    data: { ...parsed.data, evaluationId, createdById: ctx.userId },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "operationalIntervention.create",
    entityType: "OperationalIntervention",
    entityId: intervention.id,
    after: intervention,
    metadata: { evaluationId },
  });

  return NextResponse.json(intervention, { status: 201 });
}
