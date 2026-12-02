import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { calculateOverallScore } from "@/features/scoring/scoring-engine";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("evaluation.finalize")) return apiErrors.forbidden();

  const { id } = await params;
  const evaluation = await prisma.evaluation.findUnique({
    where: { id },
    include: {
      reviewCycle: { select: { scoringConfig: true } },
      sections: { include: { ratings: { include: { criterion: true } } } },
    },
  });
  if (!evaluation) return apiErrors.notFound();

  if (
    evaluation.status !== "TEAM_LEAD_SUBMITTED" &&
    evaluation.status !== "RETURNED"
  ) {
    return apiErrors.conflict(
      `Cannot approve a review in ${evaluation.status} status — every section must be submitted first.`,
    );
  }

  const incompleteSections = evaluation.sections.filter(
    (s) => s.status !== "SUBMITTED" && s.status !== "APPROVED",
  );
  if (incompleteSections.length > 0) {
    return apiErrors.validation({
      sections: incompleteSections.map(
        (s) => `${s.sectionCode} is ${s.status.toLowerCase()}.`,
      ),
    });
  }

  const config = evaluation.reviewCycle.scoringConfig;
  const scoreInput = evaluation.sections.flatMap((s) =>
    s.ratings.map((r) => ({
      criterionId: r.criterionId,
      maxPoints: Number(r.criterion.maxPoints),
      required: r.criterion.required,
      active: r.criterion.active,
      rating: r.rating,
    })),
  );
  const score = calculateOverallScore(scoreInput, {
    roundingPrecision: config.roundingPrecision,
    allowPublishWithMissingCriteria: config.allowPublishWithMissingCriteria,
  });

  if (!score.complete) {
    return apiErrors.validation({
      ratings: score.missingCriterionIds.map(
        (cid) => `Criterion ${cid} is missing a rating.`,
      ),
    });
  }

  await prisma.$transaction([
    ...evaluation.sections
      .filter((s) => s.status === "SUBMITTED")
      .map((s) =>
        prisma.evaluationSection.update({
          where: { id: s.id },
          data: {
            status: "APPROVED",
            approvedAt: new Date(),
            approvedById: ctx.userId,
          },
        }),
      ),
    prisma.evaluation.update({
      where: { id },
      data: {
        status: "HR_APPROVED",
        overallPoints: score.overallPoints,
        overallMaxPoints: score.overallMaxPoints,
        overallPercentage: score.overallPercentage,
        scoreCalculatedAt: new Date(),
      },
    }),
  ]);

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.approve",
    entityType: "Evaluation",
    entityId: id,
    after: score,
  });

  const updated = await prisma.evaluation.findUnique({
    where: { id },
    include: { sections: true },
  });
  return NextResponse.json(updated);
}
