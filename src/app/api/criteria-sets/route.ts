import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { criteriaSetCreateSchema } from "@/features/criteria/schemas";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  const canRead =
    ctx.permissions.has("criteria.manage") ||
    ctx.permissions.has("cycle.manage");
  if (!canRead) return apiErrors.forbidden();

  const sets = await prisma.criteriaSet.findMany({
    include: { _count: { select: { criteria: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items: sets });
}

export async function POST(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("criteria.manage")) return apiErrors.forbidden();

  const parsed = criteriaSetCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  let sourceCriteria: Awaited<ReturnType<typeof prisma.kpiCriterion.findMany>> =
    [];
  if (parsed.data.cloneFromId) {
    const source = await prisma.criteriaSet.findUnique({
      where: { id: parsed.data.cloneFromId },
    });
    if (!source)
      return apiErrors.validation({
        cloneFromId: ["Source criteria set not found."],
      });
    sourceCriteria = await prisma.kpiCriterion.findMany({
      where: { criteriaSetId: source.id },
    });
  }

  const criteriaSet = await prisma.$transaction(async (tx) => {
    const created = await tx.criteriaSet.create({
      data: {
        name: parsed.data.name,
        status: "DRAFT",
        createdById: ctx.userId,
      },
    });
    if (sourceCriteria.length > 0) {
      await tx.kpiCriterion.createMany({
        data: sourceCriteria.map((c) => ({
          criteriaSetId: created.id,
          code: c.code,
          sectionCode: c.sectionCode,
          ownerRole: c.ownerRole,
          name: c.name,
          description: c.description,
          ratingGuidance: c.ratingGuidance ?? undefined,
          maxPoints: c.maxPoints,
          required: c.required,
          commentRequired: c.commentRequired,
          evidenceRequired: c.evidenceRequired,
          active: c.active,
          displayOrder: c.displayOrder,
        })),
      });
    }
    return created;
  });

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "criteriaSet.create",
    entityType: "CriteriaSet",
    entityId: criteriaSet.id,
    after: criteriaSet,
    metadata: {
      clonedFrom: parsed.data.cloneFromId,
      criteriaCount: sourceCriteria.length,
    },
  });

  return NextResponse.json(criteriaSet, { status: 201 });
}
