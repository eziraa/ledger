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

  // Cascading hard delete, at the user's explicit request: this permanently
  // destroys the employee's evaluation history, not just the Employee row.
  // (Evaluation's own children — sections, criterion ratings, return
  // events, coaching actions, interventions, acknowledgements — cascade at
  // the DB level once the Evaluation row goes. EmployeeAssignment and
  // Evaluation themselves are RESTRICT on employeeId, so they must be
  // deleted explicitly before the Employee row. Any OTHER employee's
  // assignment history that names this person as teamLeadEmployeeId is
  // SET NULL by the DB automatically — they just show as "Unassigned".)
  const linkedUser = await prisma.user.findUnique({
    where: { employeeId: id },
  });
  const [assignmentCount, evaluationCount, leadOfCount] = await Promise.all([
    prisma.employeeAssignment.count({ where: { employeeId: id } }),
    prisma.evaluation.count({ where: { employeeId: id } }),
    prisma.employeeAssignment.count({ where: { teamLeadEmployeeId: id } }),
  ]);

  await prisma.$transaction(
    async (tx) => {
      await tx.evaluation.deleteMany({ where: { employeeId: id } });
      await tx.employeeAssignment.deleteMany({ where: { employeeId: id } });
      if (linkedUser) {
        await tx.user.delete({ where: { id: linkedUser.id } });
      }
      await tx.employee.delete({ where: { id } });
    },
    { timeout: 15000 },
  );

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "employee.delete",
    entityType: "Employee",
    entityId: id,
    before: employee,
    metadata: {
      cascaded: true,
      deletedEvaluations: evaluationCount,
      deletedAssignments: assignmentCount,
      deletedLoginAccount: !!linkedUser,
      otherAssignmentsUnassignedFromThisLead: leadOfCount,
    },
  });

  return NextResponse.json({
    success: true,
    deletedEvaluations: evaluationCount,
    deletedAssignments: assignmentCount,
    deletedLoginAccount: !!linkedUser,
    otherAssignmentsUnassignedFromThisLead: leadOfCount,
  });
}
