import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { assignmentCreateSchema } from "@/features/organization/schemas";
import { canViewEmployee } from "@/features/organization/scope";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const { id } = await params;
  if (!(await canViewEmployee(ctx, id))) return apiErrors.forbidden();

  const assignments = await prisma.employeeAssignment.findMany({
    where: { employeeId: id },
    include: {
      team: { include: { department: true } },
      teamLeadEmployee: true,
    },
    orderBy: { effectiveFrom: "desc" },
  });
  return NextResponse.json({ items: assignments });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("employee.manage")) return apiErrors.forbidden();

  const { id: employeeId } = await params;
  const parsed = assignmentCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }
  const data = parsed.data;

  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });
  if (!employee) return apiErrors.notFound();

  const team = await prisma.team.findUnique({ where: { id: data.teamId } });
  if (!team) return apiErrors.validation({ teamId: ["Team not found."] });

  if (data.teamLeadEmployeeId === employeeId) {
    return apiErrors.validation({
      teamLeadEmployeeId: [
        "An employee cannot be assigned as their own Team Lead.",
      ],
    });
  }

  if (data.teamLeadEmployeeId) {
    const lead = await prisma.employee.findUnique({
      where: { id: data.teamLeadEmployeeId },
    });
    if (!lead)
      return apiErrors.validation({
        teamLeadEmployeeId: ["Team Lead employee not found."],
      });
  }

  const assignment = await prisma.$transaction(async (tx) => {
    if (data.assignmentType === "PRIMARY") {
      // Close out the employee's current primary assignment, if any, so
      // history never has two open PRIMARY rows at once.
      await tx.employeeAssignment.updateMany({
        where: { employeeId, assignmentType: "PRIMARY", effectiveTo: null },
        data: { effectiveTo: data.effectiveFrom },
      });
    }

    return tx.employeeAssignment.create({
      data: {
        employeeId,
        teamId: data.teamId,
        teamLeadEmployeeId: data.teamLeadEmployeeId ?? null,
        assignmentType: data.assignmentType,
        effectiveFrom: data.effectiveFrom,
        createdById: ctx.userId,
      },
    });
  });

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "employee.assignment.create",
    entityType: "EmployeeAssignment",
    entityId: assignment.id,
    after: assignment,
    metadata: { employeeId },
  });

  return NextResponse.json(assignment, { status: 201 });
}
