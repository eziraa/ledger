import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { scoringConfigCreateSchema } from "@/features/criteria/schemas";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (
    !ctx.permissions.has("cycle.manage") &&
    !ctx.permissions.has("criteria.manage")
  ) {
    return apiErrors.forbidden();
  }

  const configs = await prisma.scoringConfig.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items: configs });
}

export async function POST(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("criteria.manage")) return apiErrors.forbidden();

  const parsed = scoringConfigCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  // isProvisional is never accepted from the client: no formula is
  // officially approved yet (docs/05 section 4 / docs/13 Q1-7), so every
  // scoring config created through the app stays provisional until the
  // company has a separate, explicit approval process for this.
  const scoringConfig = await prisma.scoringConfig.create({
    data: {
      name: parsed.data.name,
      roundingPrecision: parsed.data.roundingPrecision,
      allowPublishWithMissingCriteria:
        parsed.data.allowPublishWithMissingCriteria,
      status: "PUBLISHED",
      isProvisional: true,
      publishedAt: new Date(),
      createdById: ctx.userId,
    },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "scoringConfig.create",
    entityType: "ScoringConfig",
    entityId: scoringConfig.id,
    after: scoringConfig,
  });

  return NextResponse.json(scoringConfig, { status: 201 });
}
