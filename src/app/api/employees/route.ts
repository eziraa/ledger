import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import {
  employeeCreateSchema,
  employeeListQuerySchema,
} from "@/features/organization/schemas";
import { listEmployees } from "@/features/organization/employee-queries";

export async function GET(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const canReadAll = ctx.permissions.has("employee.read.all");
  const canReadTeam = ctx.permissions.has("employee.read.team");
  if (!canReadAll && !canReadTeam) return apiErrors.forbidden();
  if (!canReadAll && !ctx.employeeId) {
    // A Team Lead account must be linked to an Employee row to have any scope.
    return NextResponse.json({ items: [], total: 0, page: 1, pageSize: 20 });
  }

  const parsed = employeeListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const result = await listEmployees(
    parsed.data,
    canReadAll
      ? { kind: "all" }
      : { kind: "team", teamLeadEmployeeId: ctx.employeeId! },
  );
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("employee.manage")) return apiErrors.forbidden();

  const parsed = employeeCreateSchema.safeParse(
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

  const [numberTaken, emailTaken] = await Promise.all([
    prisma.employee.findUnique({
      where: { employeeNumber: parsed.data.employeeNumber },
    }),
    prisma.employee.findUnique({ where: { workEmail: parsed.data.workEmail } }),
  ]);
  if (numberTaken)
    return apiErrors.conflict(
      "An employee with this employee number already exists.",
    );
  if (emailTaken)
    return apiErrors.conflict(
      "An employee with this work email already exists.",
    );

  const employee = await prisma.employee.create({
    data: { ...parsed.data, createdById: ctx.userId },
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "employee.create",
    entityType: "Employee",
    entityId: employee.id,
    after: employee,
  });

  return NextResponse.json(employee, { status: 201 });
}
