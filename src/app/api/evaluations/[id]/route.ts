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
        select: {
          id: true,
          name: true,
          status: true,
          scoringConfig: { select: { isProvisional: true } },
        },
      },
      sections: {
        include: {
          ratings: {
            include: { criterion: true },
            orderBy: { criterion: { displayOrder: "asc" } },
          },
        },
      },
      supersededBy: { select: { id: true } },
    },
  });
  if (!evaluation) return apiErrors.notFound();
  if (!canReadEvaluation(ctx, evaluation)) return apiErrors.forbidden();

  // docs/13 Q10 ("Can Team Leads see HR criteria/results?") is an open
  // business decision — default to no until it's answered. A Team Lead who
  // can only read/write their own team's sections never receives the
  // HR_COMPLIANCE section's ratings/comments in the payload at all.
  const canSeeHrSection =
    ctx.permissions.has("evaluation.read.all") ||
    ctx.permissions.has("evaluation.write.hr");
  const visibleSections = canSeeHrSection
    ? evaluation.sections
    : evaluation.sections.filter((s) => s.sectionCode !== "HR_COMPLIANCE");

  return NextResponse.json({ ...evaluation, sections: visibleSections });
}
