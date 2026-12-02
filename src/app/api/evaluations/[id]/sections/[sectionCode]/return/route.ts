import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { returnSectionSchema } from "@/features/evaluations/schemas";
import { notifyMany } from "@/lib/notifications";

type AssignmentSnapshotShape = { teamLeadEmployeeId: string | null };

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
    include: { sections: true, employee: true },
  });
  if (!evaluation) return apiErrors.notFound();

  const section = evaluation.sections.find(
    (s) => s.sectionCode === sectionCode,
  );
  if (!section) return apiErrors.notFound();
  if (section.status !== "SUBMITTED" && section.status !== "APPROVED") {
    return apiErrors.conflict(
      "Only a submitted or approved section can be returned.",
    );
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

  // A return is always an unambiguous, explicit transition — set it
  // directly rather than through computeEvaluationStatus, whose guard
  // against regressing an approved/published review from a stray draft
  // save would otherwise block this intentional action on a revision
  // (whose sections can start life already APPROVED).
  await prisma.evaluation.update({
    where: { id: evaluationId },
    data: { status: "RETURNED" },
  });

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.section.return",
    entityType: "EvaluationSection",
    entityId: section.id,
    reason: parsed.data.reason,
    metadata: { evaluationId, sectionCode },
  });

  // docs/04 section 7: "Returned: notify assigned Team Lead with reason."
  const teamLeadEmployeeId = (
    evaluation.assignmentSnapshot as AssignmentSnapshotShape
  ).teamLeadEmployeeId;
  if (teamLeadEmployeeId) {
    const teamLeadUser = await prisma.user.findUnique({
      where: { employeeId: teamLeadEmployeeId },
    });
    if (teamLeadUser) {
      await notifyMany([teamLeadUser.id], {
        type: "SECTION_RETURNED",
        title: `${sectionCode.replace("_", " ")} returned for correction`,
        message: `${evaluation.employee.firstName} ${evaluation.employee.lastName}'s ${sectionCode.replace("_", " ").toLowerCase()} section was returned: ${parsed.data.reason}`,
        link: `/evaluations/${evaluationId}`,
      });
    }
  }

  const updated = await prisma.evaluation.findUnique({
    where: { id: evaluationId },
    include: { sections: true },
  });
  return NextResponse.json(updated);
}
