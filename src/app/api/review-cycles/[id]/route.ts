import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("cycle.manage")) return apiErrors.forbidden();

  const { id } = await params;
  const cycle = await prisma.reviewCycle.findUnique({
    where: { id },
    include: {
      criteriaSet: {
        select: {
          id: true,
          name: true,
          _count: { select: { criteria: true } },
        },
      },
      scoringConfig: true,
    },
  });
  if (!cycle) return apiErrors.notFound();

  const statusCounts = await prisma.evaluation.groupBy({
    by: ["status"],
    where: { reviewCycleId: id, supersededBy: null },
    _count: { _all: true },
  });

  return NextResponse.json({
    ...cycle,
    progress: Object.fromEntries(
      statusCounts.map((s) => [s.status, s._count._all]),
    ),
  });
}
