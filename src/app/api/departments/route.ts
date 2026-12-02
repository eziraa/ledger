import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { departmentCreateSchema } from "@/features/organization/schemas";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  const canRead =
    ctx.permissions.has("employee.read.all") ||
    ctx.permissions.has("employee.read.team") ||
    ctx.permissions.has("org.manage");
  if (!canRead) return apiErrors.forbidden();

  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ items: departments });
}

export async function POST(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("org.manage")) return apiErrors.forbidden();

  const parsed = departmentCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const existing = await prisma.department.findUnique({
    where: { code: parsed.data.code },
  });
  if (existing)
    return apiErrors.conflict("A department with this code already exists.");

  const department = await prisma.department.create({ data: parsed.data });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "department.create",
    entityType: "Department",
    entityId: department.id,
    after: department,
  });

  return NextResponse.json(department, { status: 201 });
}
