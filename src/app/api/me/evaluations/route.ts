import { NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (
    !ctx.permissions.has("evaluation.read.own.published") ||
    !ctx.employeeId
  ) {
    return NextResponse.json({ items: [] });
  }

  // Own published reviews only — never drafts, never another employee's
  // records (docs FR-ESS-01/04).
  const evaluations = await prisma.evaluation.findMany({
    where: {
      employeeId: ctx.employeeId,
      status: { in: ["PUBLISHED", "ACKNOWLEDGED"] },
      supersededBy: null,
    },
    include: {
      reviewCycle: { select: { id: true, name: true, periodStart: true } },
      acknowledgement: true,
    },
    orderBy: { reviewCycle: { periodStart: "desc" } },
  });

  return NextResponse.json({ items: evaluations });
}
