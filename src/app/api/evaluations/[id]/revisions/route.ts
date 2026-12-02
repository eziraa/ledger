import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { returnSectionSchema as revisionReasonSchema } from "@/features/evaluations/schemas";

/**
 * Post-publication correction (docs/04: "Post-publication correction creates
 * a revision/version and preserves the original"). docs/13 Q19-20 ("who can
 * reopen a finalized review, and what's the exact correction process?") are
 * open business decisions, so this is a conservative, fully-audited default:
 * HR_ADMIN only (see src/lib/permissions.ts), and the original Evaluation
 * row is never mutated — only ever read as the source to copy from.
 *
 * The new revision's sections/ratings start as an exact copy, all marked
 * APPROVED, so HR can use the existing return-for-correction flow on just
 * the specific section that was wrong, then re-approve and re-publish —
 * rather than re-collecting all 34 ratings from scratch.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("evaluation.revise")) return apiErrors.forbidden();

  const { id } = await params;
  const original = await prisma.evaluation.findUnique({
    where: { id },
    include: { sections: { include: { ratings: true } }, supersededBy: true },
  });
  if (!original) return apiErrors.notFound();
  if (original.status !== "PUBLISHED" && original.status !== "ACKNOWLEDGED") {
    return apiErrors.conflict(
      "Only a published or acknowledged review can be revised.",
    );
  }
  if (original.supersededBy) {
    return apiErrors.conflict("This review has already been revised.");
  }

  const parsed = revisionReasonSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const revision = await prisma.$transaction(async (tx) => {
    const newEvaluation = await tx.evaluation.create({
      data: {
        employeeId: original.employeeId,
        reviewCycleId: original.reviewCycleId,
        status: "HR_APPROVED",
        assignmentSnapshot: original.assignmentSnapshot as object,
        overallPoints: original.overallPoints,
        overallMaxPoints: original.overallMaxPoints,
        overallPercentage: original.overallPercentage,
        scoreCalculatedAt: original.scoreCalculatedAt,
        revisionNumber: original.revisionNumber + 1,
        supersedesId: original.id,
        revisionReason: parsed.data.reason,
      },
    });

    const newSections = await tx.evaluationSection.createManyAndReturn({
      data: original.sections.map((s) => ({
        evaluationId: newEvaluation.id,
        sectionCode: s.sectionCode,
        ownerRole: s.ownerRole,
        status: "APPROVED" as const,
        approvedAt: new Date(),
        approvedById: ctx.userId,
      })),
    });
    const newSectionIdByCode = new Map(
      newSections.map((s) => [s.sectionCode, s.id]),
    );

    const ratingRows = original.sections.flatMap((s) =>
      s.ratings.map((r) => ({
        evaluationSectionId: newSectionIdByCode.get(s.sectionCode)!,
        criterionId: r.criterionId,
        rating: r.rating,
        calculatedPoints: r.calculatedPoints,
        comment: r.comment,
        evidenceUrl: r.evidenceUrl,
        ratedById: r.ratedById,
        ratedAt: r.ratedAt,
      })),
    );
    if (ratingRows.length > 0) {
      await tx.criterionRating.createMany({ data: ratingRows });
    }

    return newEvaluation;
  });

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.revise",
    entityType: "Evaluation",
    entityId: revision.id,
    reason: parsed.data.reason,
    metadata: { originalEvaluationId: original.id },
  });

  return NextResponse.json(revision, { status: 201 });
}
