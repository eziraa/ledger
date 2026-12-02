import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { teamCreateSchema } from "@/features/organization/schemas";

export async function GET(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  const canRead =
    ctx.permissions.has("employee.read.all") ||
    ctx.permissions.has("employee.read.team") ||
    ctx.permissions.has("org.manage");
  if (!canRead) return apiErrors.forbidden();

  const departmentId =
    request.nextUrl.searchParams.get("departmentId") ?? undefined;
  const teams = await prisma.team.findMany({
    where: departmentId ? { departmentId } : undefined,
    include: { department: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ items: teams });
}

export async function POST(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("org.manage")) return apiErrors.forbidden();

  const parsed = teamCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const department = await prisma.department.findUnique({
    where: { id: parsed.data.departmentId },
  });
  if (!department)
    return apiErrors.validation({ departmentId: ["Department not found."] });

  const existing = await prisma.team.findUnique({
    where: { code: parsed.data.code },
  });
  if (existing)
    return apiErrors.conflict("A team with this code already exists.");

  const team = await prisma.team.create({ data: parsed.data });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "team.create",
    entityType: "Team",
    entityId: team.id,
    after: team,
  });

  return NextResponse.json(team, { status: 201 });
}
