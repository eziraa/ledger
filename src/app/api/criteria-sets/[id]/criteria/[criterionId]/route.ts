import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { criterionUpdateSchema } from "@/features/criteria/schemas";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; criterionId: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("criteria.manage")) return apiErrors.forbidden();

  const { id: criteriaSetId, criterionId } = await params;
  const criteriaSet = await prisma.criteriaSet.findUnique({
    where: { id: criteriaSetId },
  });
  if (!criteriaSet) return apiErrors.notFound();
  if (criteriaSet.status !== "DRAFT") {
    // Published/archived sets are immutable: a review cycle may already
    // reference this exact snapshot, and historical reports must stay
    // reproducible (docs/05 section 4-5).
    return apiErrors.conflict(
      "This criteria set is published and immutable. Clone it into a new draft to make changes.",
    );
  }

  const before = await prisma.kpiCriterion.findUnique({
    where: { id: criterionId },
  });
  if (!before || before.criteriaSetId !== criteriaSetId)
    return apiErrors.notFound();

  const parsed = criterionUpdateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const criterion = await prisma.kpiCriterion.update({
    where: { id: criterionId },
    data: parsed.data,
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "kpiCriterion.update",
    entityType: "KpiCriterion",
    entityId: criterion.id,
    before,
    after: criterion,
  });

  return NextResponse.json(criterion);
}
