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
  if (!ctx.permissions.has("criteria.manage")) return apiErrors.forbidden();

  const { id } = await params;
  const before = await prisma.criteriaSet.findUnique({
    where: { id },
    include: { _count: { select: { criteria: true } } },
  });
  if (!before) return apiErrors.notFound();
  if (before.status !== "DRAFT")
    return apiErrors.conflict("Only a draft criteria set can be published.");
  if (before._count.criteria === 0) {
    return apiErrors.conflict("Add at least one criterion before publishing.");
  }

  const criteriaSet = await prisma.criteriaSet.update({
    where: { id },
    data: { status: "PUBLISHED", publishedAt: new Date() },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "criteriaSet.publish",
    entityType: "CriteriaSet",
    entityId: criteriaSet.id,
    before,
    after: criteriaSet,
  });

  return NextResponse.json(criteriaSet);
}
