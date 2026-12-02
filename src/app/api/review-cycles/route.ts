import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { reviewCycleCreateSchema } from "@/features/review-cycles/schemas";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  // Cycle management (create/open/close/reopen/archive) stays cycle.manage
  // only (see POST below), but simply listing cycles — to pick one when
  // browsing reports — is also needed by Team Leads, who only have
  // report.read.team.
  const canList =
    ctx.permissions.has("cycle.manage") ||
    ctx.permissions.has("report.read.all") ||
    ctx.permissions.has("report.read.team");
  if (!canList) return apiErrors.forbidden();

  const cycles = await prisma.reviewCycle.findMany({
    include: {
      criteriaSet: { select: { id: true, name: true } },
      scoringConfig: { select: { id: true, name: true, isProvisional: true } },
      _count: { select: { evaluations: true } },
    },
    orderBy: { periodStart: "desc" },
  });
  return NextResponse.json({ items: cycles });
}

export async function POST(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("cycle.manage")) return apiErrors.forbidden();

  const parsed = reviewCycleCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const [criteriaSet, scoringConfig] = await Promise.all([
    prisma.criteriaSet.findUnique({ where: { id: parsed.data.criteriaSetId } }),
    prisma.scoringConfig.findUnique({
      where: { id: parsed.data.scoringConfigId },
    }),
  ]);
  if (!criteriaSet || criteriaSet.status !== "PUBLISHED") {
    return apiErrors.validation({
      criteriaSetId: ["Select a published criteria set."],
    });
  }
  if (!scoringConfig || scoringConfig.status !== "PUBLISHED") {
    return apiErrors.validation({
      scoringConfigId: ["Select a published scoring config."],
    });
  }

  const existingName = await prisma.reviewCycle.findUnique({
    where: { name: parsed.data.name },
  });
  if (existingName)
    return apiErrors.conflict("A review cycle with this name already exists.");

  const cycle = await prisma.reviewCycle.create({
    data: { ...parsed.data, createdById: ctx.userId },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "reviewCycle.create",
    entityType: "ReviewCycle",
    entityId: cycle.id,
    after: cycle,
  });

  return NextResponse.json(cycle, { status: 201 });
}
