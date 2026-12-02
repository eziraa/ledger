import "server-only";

import { prisma } from "@/lib/db";
import type { AuthContext } from "@/lib/auth/context";

/**
 * Team Lead scope resolution — the ONLY place that decides which employees a
 * Team Lead may read or evaluate. Always derived from effective-dated
 * `EmployeeAssignment` rows in the database, never from a client-supplied
 * team or employee id (docs/03 section 3).
 *
 * `asOf` defaults to now for directory/dashboard reads. Evaluation-scoped
 * callers (Phase 4+) must pass the review cycle's period so that a Team
 * Lead's access to a past review reflects who they led *at that time*, not
 * their current team.
 */
export async function resolveTeamLeadScopeEmployeeIds(
  teamLeadEmployeeId: string,
  asOf: Date = new Date(),
): Promise<string[]> {
  const assignments = await prisma.employeeAssignment.findMany({
    where: {
      teamLeadEmployeeId,
      effectiveFrom: { lte: asOf },
      OR: [{ effectiveTo: null }, { effectiveTo: { gt: asOf } }],
    },
    select: { employeeId: true },
  });
  return [...new Set(assignments.map((a) => a.employeeId))];
}

export async function isEmployeeInTeamLeadScope(
  teamLeadEmployeeId: string,
  employeeId: string,
  asOf: Date = new Date(),
): Promise<boolean> {
  const count = await prisma.employeeAssignment.count({
    where: {
      teamLeadEmployeeId,
      employeeId,
      effectiveFrom: { lte: asOf },
      OR: [{ effectiveTo: null }, { effectiveTo: { gt: asOf } }],
    },
  });
  return count > 0;
}

/**
 * Single-record authorization for an employee profile/assignment history:
 * company-wide readers, the employee themself, or their current Team Lead.
 */
export async function canViewEmployee(
  ctx: AuthContext,
  employeeId: string,
): Promise<boolean> {
  if (ctx.permissions.has("employee.read.all")) return true;
  if (ctx.employeeId === employeeId) return true;
  if (ctx.permissions.has("employee.read.team") && ctx.employeeId) {
    return isEmployeeInTeamLeadScope(ctx.employeeId, employeeId);
  }
  return false;
}

export async function getCurrentAssignment(
  employeeId: string,
  asOf: Date = new Date(),
) {
  return prisma.employeeAssignment.findFirst({
    where: {
      employeeId,
      assignmentType: "PRIMARY",
      effectiveFrom: { lte: asOf },
      OR: [{ effectiveTo: null }, { effectiveTo: { gt: asOf } }],
    },
    include: {
      team: { include: { department: true } },
      teamLeadEmployee: true,
    },
    orderBy: { effectiveFrom: "desc" },
  });
}
