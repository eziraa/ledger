import { NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";
import { getCurrentAssignment } from "@/features/organization/scope";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const employee = ctx.employeeId
    ? await prisma.employee.findUnique({
        where: { id: ctx.employeeId },
        include: { department: true },
      })
    : null;

  const currentAssignment = ctx.employeeId
    ? await getCurrentAssignment(ctx.employeeId)
    : null;

  return NextResponse.json({
    userId: ctx.userId,
    email: ctx.email,
    displayName: ctx.displayName,
    roles: ctx.roles,
    employeeId: ctx.employeeId,
    employee: employee ? { ...employee, currentAssignment } : null,
  });
}
