import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { returnSectionSchema } from "@/features/evaluations/schemas";
import { computeEvaluationStatus } from "@/features/evaluations/status";
import type { SectionCode } from "@/generated/prisma/client";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sectionCode: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("evaluation.return")) return apiErrors.forbidden();

  const { id: evaluationId, sectionCode } = await params;
  const evaluation = await prisma.evaluation.findUnique({
    where: { id: evaluationId },
    include: { sections: true },
  });
  if (!evaluation) return apiErrors.notFound();

  const section = evaluation.sections.find(
    (s) => s.sectionCode === sectionCode,
  );
  if (!section) return apiErrors.notFound();
  if (section.status !== "SUBMITTED") {
    return apiErrors.conflict("Only a submitted section can be returned.");
  }

  const parsed = returnSectionSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  await prisma.$transaction([
    prisma.evaluationSection.update({
      where: { id: section.id },
      data: {
        status: "RETURNED",
        returnedAt: new Date(),
        returnReason: parsed.data.reason,
      },
    }),
    prisma.returnEvent.create({
      data: {
        evaluationId,
        sectionCode: section.sectionCode,
        reason: parsed.data.reason,
        returnedById: ctx.userId,
      },
    }),
  ]);

  const allSections = evaluation.sections.map((s) => ({
    sectionCode: s.sectionCode as SectionCode,
    status: s.id === section.id ? ("RETURNED" as const) : s.status,
  }));
  const newEvaluationStatus = computeEvaluationStatus(
    allSections,
    evaluation.status,
  );
  await prisma.evaluation.update({
    where: { id: evaluationId },
    data: { status: newEvaluationStatus },
  });

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.section.return",
    entityType: "EvaluationSection",
    entityId: section.id,
    reason: parsed.data.reason,
    metadata: { evaluationId, sectionCode },
  });

  const updated = await prisma.evaluation.findUnique({
    where: { id: evaluationId },
    include: { sections: true },
  });
  return NextResponse.json(updated);
}
