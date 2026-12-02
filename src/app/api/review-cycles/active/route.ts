import { NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  const canRead =
    ctx.permissions.has("evaluation.read.all") ||
    ctx.permissions.has("evaluation.read.team") ||
    ctx.permissions.has("evaluation.write.team") ||
    ctx.permissions.has("evaluation.write.hr");
  if (!canRead) return apiErrors.forbidden();

  const cycle = await prisma.reviewCycle.findFirst({
    where: { status: { in: ["OPEN", "IN_PROGRESS", "CLOSING"] } },
    orderBy: { periodStart: "desc" },
  });

  return NextResponse.json({ cycle });
}
