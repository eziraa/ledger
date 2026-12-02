import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { employeeUpdateSchema } from "@/features/organization/schemas";
import {
  canViewEmployee,
  getCurrentAssignment,
} from "@/features/organization/scope";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const { id } = await params;
  if (!(await canViewEmployee(ctx, id))) return apiErrors.forbidden();

  const employee = await prisma.employee.findUnique({
    where: { id },
    include: { department: true },
  });
  if (!employee) return apiErrors.notFound();

  const currentAssignment = await getCurrentAssignment(id);
  return NextResponse.json({ ...employee, currentAssignment });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("employee.manage")) return apiErrors.forbidden();

  const { id } = await params;
  const parsed = employeeUpdateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const before = await prisma.employee.findUnique({ where: { id } });
  if (!before) return apiErrors.notFound();

  if (parsed.data.workEmail && parsed.data.workEmail !== before.workEmail) {
    const emailTaken = await prisma.employee.findUnique({
      where: { workEmail: parsed.data.workEmail },
    });
    if (emailTaken)
      return apiErrors.conflict(
        "An employee with this work email already exists.",
      );
  }

  const employee = await prisma.employee.update({
    where: { id },
    data: parsed.data,
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "employee.update",
    entityType: "Employee",
    entityId: employee.id,
    before,
    after: employee,
  });

  return NextResponse.json(employee);
}
