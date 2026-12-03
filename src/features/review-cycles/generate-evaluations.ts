import "server-only";

import { prisma } from "@/lib/db";
import { getCurrentAssignment } from "@/features/organization/scope";
import type { SectionCode, SectionOwnerRole } from "@/generated/prisma/client";

const SECTION_OWNER: Record<SectionCode, SectionOwnerRole> = {
  TECHNICAL: "TEAM_LEAD",
  INTERPERSONAL: "TEAM_LEAD",
  HR_COMPLIANCE: "HR",
};

export type GenerateEvaluationsResult = {
  created: number;
  alreadyExisted: number;
  skipped: { employeeId: string; employeeName: string; reason: string }[];
};

type CycleWithCriteria = Awaited<
  ReturnType<
    typeof prisma.reviewCycle.findUniqueOrThrow<{
      where: { id: string };
      include: {
        criteriaSet: { include: { criteria: { where: { active: true } } } };
      };
    }>
  >
>;

/**
 * Ensures a single employee has an Evaluation row for a cycle, applying the
 * same eligibility rule as the batch generator below (ACTIVE employment +
 * a PRIMARY team assignment effective at the cycle's period start). Used
 * both by the batch generator and by on-demand healing when a Team Lead's
 * roster changes after a cycle has already been opened (see
 * `/api/evaluations` GET, which calls this so a newly assigned team member
 * never silently stays missing from the list).
 *
 * Safe to call more than once — a no-op if the employee already has a
 * (employeeId, reviewCycleId, revisionNumber=1) row.
 */
export async function ensureEvaluationForEmployee(
  employee: { id: string; jobTitle: string; seniorityLevel: string },
  cycle: CycleWithCriteria,
): Promise<{ created: boolean; skippedReason?: string }> {
  const existing = await prisma.evaluation.findFirst({
    where: {
      employeeId: employee.id,
      reviewCycleId: cycle.id,
      revisionNumber: 1,
    },
    select: { id: true },
  });
  if (existing) return { created: false };

  const assignment = await getCurrentAssignment(employee.id, cycle.periodStart);
  if (!assignment) {
    return {
      created: false,
      skippedReason:
        "No active team assignment effective for this review period.",
    };
  }

  const assignmentSnapshot = {
    departmentId: assignment.team.department.id,
    departmentName: assignment.team.department.name,
    teamId: assignment.team.id,
    teamName: assignment.team.name,
    teamLeadEmployeeId: assignment.teamLeadEmployeeId,
    teamLeadName: assignment.teamLeadEmployee
      ? `${assignment.teamLeadEmployee.firstName} ${assignment.teamLeadEmployee.lastName}`
      : null,
    jobTitle: employee.jobTitle,
    seniorityLevel: employee.seniorityLevel,
  };

  await prisma.$transaction(
    async (tx) => {
      const evaluation = await tx.evaluation.create({
        data: {
          employeeId: employee.id,
          reviewCycleId: cycle.id,
          status: "NOT_STARTED",
          assignmentSnapshot,
        },
      });

      for (const sectionCode of [
        "TECHNICAL",
        "INTERPERSONAL",
        "HR_COMPLIANCE",
      ] as const) {
        const section = await tx.evaluationSection.create({
          data: {
            evaluationId: evaluation.id,
            sectionCode,
            ownerRole: SECTION_OWNER[sectionCode],
            status: "NOT_STARTED",
          },
        });

        const criteriaForSection = cycle.criteriaSet.criteria.filter(
          (c) => c.sectionCode === sectionCode,
        );
        if (criteriaForSection.length > 0) {
          await tx.criterionRating.createMany({
            data: criteriaForSection.map((criterion) => ({
              evaluationSectionId: section.id,
              criterionId: criterion.id,
            })),
          });
        }
      }
    },
    { timeout: 15000 },
  );

  return { created: true };
}

/**
 * Creates the Evaluation/EvaluationSection/CriterionRating rows for every
 * eligible employee in a cycle. Eligibility default (docs/13 Q16-17 is an
 * open business decision; this is the conservative placeholder): an employee
 * must have `employmentStatus: ACTIVE` AND a current PRIMARY team
 * assignment effective at the cycle's period start. Anyone else is skipped
 * and reported, never silently dropped.
 *
 * Safe to call more than once for the same cycle — an employee who already
 * has a (employeeId, reviewCycleId, revisionNumber=1) row is left untouched.
 */
export async function generateEvaluationsForCycle(
  cycleId: string,
): Promise<GenerateEvaluationsResult> {
  const cycle = await prisma.reviewCycle.findUniqueOrThrow({
    where: { id: cycleId },
    include: {
      criteriaSet: { include: { criteria: { where: { active: true } } } },
    },
  });

  const eligibleEmployees = await prisma.employee.findMany({
    where: { employmentStatus: "ACTIVE" },
  });

  const result: GenerateEvaluationsResult = {
    created: 0,
    alreadyExisted: 0,
    skipped: [],
  };

  for (const employee of eligibleEmployees) {
    const outcome = await ensureEvaluationForEmployee(employee, cycle);
    if (outcome.created) {
      result.created += 1;
    } else if (outcome.skippedReason) {
      result.skipped.push({
        employeeId: employee.id,
        employeeName: `${employee.firstName} ${employee.lastName}`,
        reason: outcome.skippedReason,
      });
    } else {
      result.alreadyExisted += 1;
    }
  }

  return result;
}
