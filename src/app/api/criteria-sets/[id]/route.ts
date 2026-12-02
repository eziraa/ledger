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
  const canRead =
    ctx.permissions.has("criteria.manage") ||
    ctx.permissions.has("cycle.manage");
  if (!canRead) return apiErrors.forbidden();

  const { id } = await params;
  const criteriaSet = await prisma.criteriaSet.findUnique({
    where: { id },
    include: { criteria: { orderBy: { displayOrder: "asc" } } },
  });
  if (!criteriaSet) return apiErrors.notFound();

  return NextResponse.json(criteriaSet);
}
