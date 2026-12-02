import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { criterionCreateSchema } from "@/features/criteria/schemas";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("criteria.manage")) return apiErrors.forbidden();

  const { id: criteriaSetId } = await params;
  const criteriaSet = await prisma.criteriaSet.findUnique({
    where: { id: criteriaSetId },
  });
  if (!criteriaSet) return apiErrors.notFound();
  if (criteriaSet.status !== "DRAFT") {
    return apiErrors.conflict(
      "Only a draft criteria set can have criteria added.",
    );
  }

  const parsed = criterionCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const existing = await prisma.kpiCriterion.findUnique({
    where: { criteriaSetId_code: { criteriaSetId, code: parsed.data.code } },
  });
  if (existing)
    return apiErrors.conflict(
      "A criterion with this code already exists in this set.",
    );

  const criterion = await prisma.kpiCriterion.create({
    data: { ...parsed.data, criteriaSetId },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "kpiCriterion.create",
    entityType: "KpiCriterion",
    entityId: criterion.id,
    after: criterion,
    metadata: { criteriaSetId },
  });

  return NextResponse.json(criterion, { status: 201 });
}
