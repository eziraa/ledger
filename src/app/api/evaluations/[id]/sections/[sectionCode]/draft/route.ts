import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { ratingDraftSchema } from "@/features/evaluations/schemas";
import { isTeamLeadOfEvaluation } from "@/features/evaluations/authorization";
import { computeEvaluationStatus } from "@/features/evaluations/status";
import { calculateCriterionPoints } from "@/features/scoring/scoring-engine";
import type { SectionCode } from "@/generated/prisma/client";

const EDITABLE_SECTION_STATUSES = ["NOT_STARTED", "DRAFT", "RETURNED"] as const;
const EDITABLE_CYCLE_STATUSES = ["OPEN", "IN_PROGRESS", "CLOSING"] as const;

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sectionCode: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const { id: evaluationId, sectionCode } = await params;

  const evaluation = await prisma.evaluation.findUnique({
    where: { id: evaluationId },
    include: {
      reviewCycle: { select: { status: true, scoringConfig: true } },
      sections: true,
    },
  });
  if (!evaluation) return apiErrors.notFound();

  const section = evaluation.sections.find(
    (s) => s.sectionCode === sectionCode,
  );
  if (!section) return apiErrors.notFound();

  const isTeamLeadSection =
    section.sectionCode === "TECHNICAL" ||
    section.sectionCode === "INTERPERSONAL";
  const authorized = isTeamLeadSection
    ? ctx.permissions.has("evaluation.write.team") &&
      isTeamLeadOfEvaluation(ctx, evaluation.assignmentSnapshot)
    : ctx.permissions.has("evaluation.write.hr");
  if (!authorized) return apiErrors.forbidden();

  if (
    !EDITABLE_SECTION_STATUSES.includes(
      section.status as (typeof EDITABLE_SECTION_STATUSES)[number],
    )
  ) {
    return apiErrors.conflict(
      `This section is ${section.status.toLowerCase()} and can no longer be edited.`,
    );
  }
  if (
    !EDITABLE_CYCLE_STATUSES.includes(
      evaluation.reviewCycle.status as (typeof EDITABLE_CYCLE_STATUSES)[number],
    )
  ) {
    return apiErrors.conflict("This review cycle is not open for edits.");
  }

  const parsed = ratingDraftSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const criteria = await prisma.kpiCriterion.findMany({
    where: { id: { in: parsed.data.ratings.map((r) => r.criterionId) } },
  });
  const criterionById = new Map(criteria.map((c) => [c.id, c]));

  const scoringConfig = evaluation.reviewCycle.scoringConfig;

  // Deliberately NOT wrapped in `$transaction`: an interactive transaction
  // holding open one DB connection while awaiting N sequential round-trips
  // can outlast Prisma's 5s transaction timeout on a remote database (seen
  // in testing against Neon with 15 criteria). Running the updates
  // concurrently instead turns N round-trips into ~1. This sacrifices
  // all-or-nothing atomicity across criteria, which is an acceptable
  // trade-off for an explicitly non-final draft save — unlike submit/
  // publish, nothing here is a one-way transition.
  await Promise.all(
    parsed.data.ratings.map((r) => {
      const criterion = criterionById.get(r.criterionId);
      const calculatedPoints =
        criterion && r.rating !== null
          ? calculateCriterionPoints(r.rating, Number(criterion.maxPoints), {
              roundingPrecision: scoringConfig.roundingPrecision,
              allowPublishWithMissingCriteria:
                scoringConfig.allowPublishWithMissingCriteria,
            })
          : null;

      return prisma.criterionRating.update({
        where: {
          evaluationSectionId_criterionId: {
            evaluationSectionId: section.id,
            criterionId: r.criterionId,
          },
        },
        data: {
          rating: r.rating,
          calculatedPoints,
          comment: r.comment ?? null,
          evidenceUrl: r.evidenceUrl ?? null,
          ratedById: ctx.userId,
          ratedAt: new Date(),
        },
      });
    }),
  );

  const newSectionStatus =
    section.status === "NOT_STARTED" ? "DRAFT" : section.status;
  await prisma.evaluationSection.update({
    where: { id: section.id },
    data: { status: newSectionStatus },
  });

  const allSections = evaluation.sections.map((s) =>
    s.id === section.id
      ? { sectionCode: s.sectionCode as SectionCode, status: newSectionStatus }
      : { sectionCode: s.sectionCode, status: s.status },
  );
  const newEvaluationStatus = computeEvaluationStatus(
    allSections,
    evaluation.status,
  );
  if (newEvaluationStatus !== evaluation.status) {
    await prisma.evaluation.update({
      where: { id: evaluationId },
      data: { status: newEvaluationStatus },
    });
  }

  // First save on a cycle moves it from OPEN to IN_PROGRESS.
  if (
    evaluation.status === "NOT_STARTED" &&
    evaluation.reviewCycle.status === "OPEN"
  ) {
    await prisma.reviewCycle.update({
      where: { id: evaluation.reviewCycleId },
      data: { status: "IN_PROGRESS" },
    });
  }

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.section.saveDraft",
    entityType: "EvaluationSection",
    entityId: section.id,
    metadata: {
      evaluationId,
      sectionCode,
      ratingCount: parsed.data.ratings.length,
    },
  });

  const updated = await prisma.evaluationSection.findUnique({
    where: { id: section.id },
    include: { ratings: { include: { criterion: true } } },
  });
  return NextResponse.json(updated);
}
