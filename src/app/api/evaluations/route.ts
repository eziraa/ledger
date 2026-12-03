import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";
import { resolveTeamLeadScopeEmployeeIds } from "@/features/organization/scope";
import { ensureEvaluationForEmployee } from "@/features/review-cycles/generate-evaluations";

export async function GET(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const reviewCycleId = request.nextUrl.searchParams.get("reviewCycleId");
  if (!reviewCycleId) {
    return apiErrors.validation({ reviewCycleId: ["Required."] });
  }

  const canReadAll = ctx.permissions.has("evaluation.read.all");
  const canReadTeam =
    ctx.permissions.has("evaluation.read.team") ||
    ctx.permissions.has("evaluation.write.team");

  if (!canReadAll && !canReadTeam) return apiErrors.forbidden();
  const teamLeadEmployeeId = ctx.employeeId;
  if (!canReadAll && !teamLeadEmployeeId) {
    return NextResponse.json({ items: [] });
  }

  // Self-heal: a Team Lead's roster can change after a cycle is opened
  // (new hire, reassignment) and evaluations are only batch-generated once,
  // at cycle-open time. Rather than let a currently-assigned team member
  // silently never show up, make sure every employee this Team Lead
  // currently leads has an Evaluation row for an in-flight cycle before
  // listing it. No-op for anyone who already has one.
  if (!canReadAll && teamLeadEmployeeId) {
    const cycle = await prisma.reviewCycle.findUnique({
      where: { id: reviewCycleId },
      include: {
        criteriaSet: { include: { criteria: { where: { active: true } } } },
      },
    });
    if (cycle && (cycle.status === "OPEN" || cycle.status === "IN_PROGRESS")) {
      const scopeEmployeeIds =
        await resolveTeamLeadScopeEmployeeIds(teamLeadEmployeeId);
      if (scopeEmployeeIds.length > 0) {
        const employees = await prisma.employee.findMany({
          where: { id: { in: scopeEmployeeIds }, employmentStatus: "ACTIVE" },
          select: { id: true, jobTitle: true, seniorityLevel: true },
        });
        for (const employee of employees) {
          await ensureEvaluationForEmployee(employee, cycle);
        }
      }
    }
  }

  const status = request.nextUrl.searchParams.get("status");
  const departmentId = request.nextUrl.searchParams.get("departmentId");
  const q = request.nextUrl.searchParams.get("q");

  const evaluations = await prisma.evaluation.findMany({
    where: {
      reviewCycleId,
      // "Current" revision only — a row that something else has superseded
      // (see the revisions endpoint) is history, not today's list.
      supersededBy: null,
      ...(canReadAll
        ? {}
        : {
            assignmentSnapshot: {
              path: ["teamLeadEmployeeId"],
              equals: teamLeadEmployeeId as string,
            },
          }),
      ...(status ? { status: status as never } : {}),
      ...(departmentId || q
        ? {
            employee: {
              ...(departmentId ? { departmentId } : {}),
              ...(q
                ? {
                    OR: [
                      {
                        firstName: {
                          contains: q,
                          mode: "insensitive" as const,
                        },
                      },
                      {
                        lastName: { contains: q, mode: "insensitive" as const },
                      },
                    ],
                  }
                : {}),
            },
          }
        : {}),
    },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeNumber: true,
          department: { select: { id: true, name: true } },
        },
      },
      sections: { select: { sectionCode: true, status: true } },
    },
    orderBy: [{ employee: { lastName: "asc" } }],
  });

  // Same policy as the detail endpoint: docs/13 Q10 is unresolved, so a
  // Team Lead who can't read HR content doesn't see that section at all,
  // not even its status.
  const canSeeHrSection =
    canReadAll || ctx.permissions.has("evaluation.write.hr");
  const items = canSeeHrSection
    ? evaluations
    : evaluations.map((e) => ({
        ...e,
        sections: e.sections.filter((s) => s.sectionCode !== "HR_COMPLIANCE"),
      }));

  return NextResponse.json({ items });
}
