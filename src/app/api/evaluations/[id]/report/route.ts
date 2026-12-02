import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";
import { canReadEvaluation } from "@/features/evaluations/authorization";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const { id } = await params;
  const evaluation = await prisma.evaluation.findUnique({
    where: { id },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeNumber: true,
          jobTitle: true,
        },
      },
      reviewCycle: {
        select: { id: true, name: true, periodStart: true, periodEnd: true },
      },
      publishedBy: { select: { displayName: true } },
      acknowledgement: {
        include: { employee: { select: { firstName: true, lastName: true } } },
      },
      sections: {
        include: {
          ratings: {
            include: { criterion: true },
            orderBy: { criterion: { displayOrder: "asc" } },
          },
        },
      },
      coachingActions: true,
      operationalInterventions: true,
    },
  });
  if (!evaluation) return apiErrors.notFound();
  if (!canReadEvaluation(ctx, evaluation)) return apiErrors.forbidden();

  const canSeeHrContent =
    ctx.permissions.has("evaluation.read.all") ||
    ctx.permissions.has("evaluation.write.hr");
  const isSelfView = ctx.employeeId === evaluation.employeeId;
  // docs/13 Q10 ("can Team Leads see HR criteria/results?") only concerns
  // a TEAM LEAD viewing someone else's report — it is not a reason to hide
  // an employee's own HR & Organizational Compliance section from them.
  // The ledger report's documented structure (docs/10) always has all three
  // sections for whoever is entitled to see the published report at all.
  const isTeamLeadOnlyView = !canSeeHrContent && !isSelfView;

  const visibleSections = isTeamLeadOnlyView
    ? evaluation.sections.filter((s) => s.sectionCode !== "HR_COMPLIANCE")
    : evaluation.sections;

  // Internal-only HR notes (coaching/interventions) are different: those
  // stay hidden from the employee even on their own report (docs/09), and
  // are never shown to a Team Lead who isn't also HR.
  const coachingActions = canSeeHrContent
    ? evaluation.coachingActions
    : isSelfView
      ? evaluation.coachingActions.filter(
          (a) => a.visibility === "EMPLOYEE_VISIBLE",
        )
      : [];
  const operationalInterventions = canSeeHrContent
    ? evaluation.operationalInterventions
    : isSelfView
      ? evaluation.operationalInterventions.filter(
          (i) => i.visibility === "EMPLOYEE_VISIBLE",
        )
      : [];

  return NextResponse.json({
    ...evaluation,
    sections: visibleSections,
    coachingActions,
    operationalInterventions,
  });
}
