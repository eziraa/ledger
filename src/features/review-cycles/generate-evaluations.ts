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

  const existingEvaluations = await prisma.evaluation.findMany({
    where: { reviewCycleId: cycleId, revisionNumber: 1 },
    select: { employeeId: true },
  });
  const existingIds = new Set(existingEvaluations.map((e) => e.employeeId));

  const result: GenerateEvaluationsResult = {
    created: 0,
    alreadyExisted: 0,
    skipped: [],
  };

  for (const employee of eligibleEmployees) {
    if (existingIds.has(employee.id)) {
      result.alreadyExisted += 1;
      continue;
    }

    const assignment = await getCurrentAssignment(
      employee.id,
      cycle.periodStart,
    );
    if (!assignment) {
      result.skipped.push({
        employeeId: employee.id,
        employeeName: `${employee.firstName} ${employee.lastName}`,
        reason: "No active team assignment effective for this review period.",
      });
      continue;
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
            reviewCycleId: cycleId,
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

    result.created += 1;
  }

  return result;
}
