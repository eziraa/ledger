import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { isTeamLeadOfEvaluation } from "@/features/evaluations/authorization";
import { computeEvaluationStatus } from "@/features/evaluations/status";
import type { SectionCode } from "@/generated/prisma/client";

const EDITABLE_SECTION_STATUSES = ["NOT_STARTED", "DRAFT", "RETURNED"] as const;

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; sectionCode: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const { id: evaluationId, sectionCode } = await params;

  const evaluation = await prisma.evaluation.findUnique({
    where: { id: evaluationId },
    include: {
      reviewCycle: { select: { status: true } },
      sections: { include: { ratings: { include: { criterion: true } } } },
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
    ? ctx.permissions.has("evaluation.submit.team") &&
      isTeamLeadOfEvaluation(ctx, evaluation.assignmentSnapshot)
    : ctx.permissions.has("evaluation.write.hr");
  if (!authorized) return apiErrors.forbidden();

  if (
    !EDITABLE_SECTION_STATUSES.includes(
      section.status as (typeof EDITABLE_SECTION_STATUSES)[number],
    )
  ) {
    return apiErrors.conflict(
      `This section is already ${section.status.toLowerCase()}.`,
    );
  }
  if (
    !["OPEN", "IN_PROGRESS", "CLOSING"].includes(evaluation.reviewCycle.status)
  ) {
    return apiErrors.conflict("This review cycle is not open for submission.");
  }

  const missing: string[] = [];
  for (const r of section.ratings) {
    if (!r.criterion.active) continue;
    if (r.criterion.required && r.rating === null) {
      missing.push(r.criterion.name);
    } else if (r.criterion.commentRequired && !r.comment?.trim()) {
      missing.push(`${r.criterion.name} (comment required)`);
    }
  }
  if (missing.length > 0) {
    return apiErrors.validation(
      { ratings: missing },
      "Complete all required criteria before submitting.",
    );
  }

  await prisma.evaluationSection.update({
    where: { id: section.id },
    data: {
      status: "SUBMITTED",
      submittedAt: new Date(),
      submittedById: ctx.userId,
    },
  });

  const allSections = evaluation.sections.map((s) => ({
    sectionCode: s.sectionCode as SectionCode,
    status: s.id === section.id ? ("SUBMITTED" as const) : s.status,
  }));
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

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.section.submit",
    entityType: "EvaluationSection",
    entityId: section.id,
    metadata: { evaluationId, sectionCode },
  });

  const updated = await prisma.evaluation.findUnique({
    where: { id: evaluationId },
    include: { sections: true },
  });
  return NextResponse.json(updated);
}
