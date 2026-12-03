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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("employee.manage")) return apiErrors.forbidden();

  const { id } = await params;
  const employee = await prisma.employee.findUnique({ where: { id } });
  if (!employee) return apiErrors.notFound();

  // Deleting is only safe when nothing in the system historically depends
  // on this employee record — any of the below would either be blocked by a
  // foreign key constraint anyway, or (for the team-lead-of case) silently
  // null out another employee's assignment history. Anyone with real
  // history should be deactivated via employmentStatus: TERMINATED instead,
  // which preserves their evaluation/assignment/audit trail.
  const [
    ownAssignmentCount,
    leadOfAssignmentCount,
    evaluationCount,
    acknowledgementCount,
    linkedUser,
  ] = await Promise.all([
    prisma.employeeAssignment.count({ where: { employeeId: id } }),
    prisma.employeeAssignment.count({ where: { teamLeadEmployeeId: id } }),
    prisma.evaluation.count({ where: { employeeId: id } }),
    prisma.acknowledgement.count({ where: { employeeId: id } }),
    prisma.user.findUnique({ where: { employeeId: id } }),
  ]);

  if (
    ownAssignmentCount > 0 ||
    leadOfAssignmentCount > 0 ||
    evaluationCount > 0 ||
    acknowledgementCount > 0 ||
    linkedUser
  ) {
    return apiErrors.conflict(
      "This employee has existing team assignments, evaluations, or a login account, so deleting them would destroy historical records. Set their employment status to Terminated instead.",
    );
  }

  await prisma.employee.delete({ where: { id } });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "employee.delete",
    entityType: "Employee",
    entityId: id,
    before: employee,
  });

  return NextResponse.json({ success: true });
}
