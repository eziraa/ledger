import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";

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

  const evaluations = await prisma.evaluation.findMany({
    where: {
      reviewCycleId,
      revisionNumber: 1,
      ...(canReadAll
        ? {}
        : {
            assignmentSnapshot: {
              path: ["teamLeadEmployeeId"],
              equals: teamLeadEmployeeId as string,
            },
          }),
    },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeNumber: true,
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
