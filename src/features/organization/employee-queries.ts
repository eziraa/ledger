import "server-only";

import { prisma } from "@/lib/db";
import type { EmployeeListQuery } from "@/features/organization/schemas";
import { resolveTeamLeadScopeEmployeeIds } from "@/features/organization/scope";

export type EmployeeListScope =
  { kind: "all" } | { kind: "team"; teamLeadEmployeeId: string };

/**
 * Lists employees for either the company-wide view (HR/Admin) or a single
 * Team Lead's scope. The scope is resolved from `EmployeeAssignment` before
 * this function ever sees a filter value, so a Team Lead can't widen their
 * own result set by passing a different `teamId`/`departmentId` — those only
 * narrow further within whatever scope they're intersected with below.
 */
export async function listEmployees(
  query: EmployeeListQuery,
  scope: EmployeeListScope,
) {
  const now = new Date();

  let allowedIds: string[] | null = null;
  if (scope.kind === "team") {
    allowedIds = await resolveTeamLeadScopeEmployeeIds(
      scope.teamLeadEmployeeId,
      now,
    );
    if (allowedIds.length === 0) {
      return {
        items: [],
        total: 0,
        page: query.page,
        pageSize: query.pageSize,
      };
    }
  }

  if (query.teamId) {
    const assignments = await prisma.employeeAssignment.findMany({
      where: {
        teamId: query.teamId,
        effectiveFrom: { lte: now },
        OR: [{ effectiveTo: null }, { effectiveTo: { gt: now } }],
      },
      select: { employeeId: true },
    });
    const teamIds = new Set(assignments.map((a) => a.employeeId));
    allowedIds = allowedIds
      ? allowedIds.filter((id) => teamIds.has(id))
      : [...teamIds];
  }

  const where = {
    ...(allowedIds ? { id: { in: allowedIds } } : {}),
    ...(query.departmentId ? { departmentId: query.departmentId } : {}),
    ...(query.employmentStatus
      ? { employmentStatus: query.employmentStatus }
      : {}),
    ...(query.q
      ? {
          OR: [
            { firstName: { contains: query.q, mode: "insensitive" as const } },
            { lastName: { contains: query.q, mode: "insensitive" as const } },
            {
              employeeNumber: {
                contains: query.q,
                mode: "insensitive" as const,
              },
            },
            { workEmail: { contains: query.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, employees] = await Promise.all([
    prisma.employee.count({ where }),
    prisma.employee.findMany({
      where,
      include: { department: true },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
  ]);

  const currentAssignments = await prisma.employeeAssignment.findMany({
    where: {
      employeeId: { in: employees.map((e) => e.id) },
      assignmentType: "PRIMARY",
      effectiveFrom: { lte: now },
      OR: [{ effectiveTo: null }, { effectiveTo: { gt: now } }],
    },
    include: { team: true, teamLeadEmployee: true },
  });
  const assignmentByEmployeeId = new Map(
    currentAssignments.map((a) => [a.employeeId, a]),
  );

  const items = employees.map((employee) => ({
    ...employee,
    currentAssignment: assignmentByEmployeeId.get(employee.id) ?? null,
  }));

  return { items, total, page: query.page, pageSize: query.pageSize };
}
