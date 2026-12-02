import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { notifyMany } from "@/lib/notifications";

type AssignmentSnapshotShape = { teamLeadEmployeeId: string | null };

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("evaluation.publish")) return apiErrors.forbidden();

  const { id } = await params;
  const before = await prisma.evaluation.findUnique({ where: { id } });
  if (!before) return apiErrors.notFound();
  if (before.status !== "HR_APPROVED") {
    return apiErrors.conflict("Only an HR-approved review can be published.");
  }

  const evaluation = await prisma.evaluation.update({
    where: { id },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
      publishedById: ctx.userId,
    },
  });

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "evaluation.publish",
    entityType: "Evaluation",
    entityId: id,
    before,
    after: evaluation,
  });

  // docs/04 section 7: "Published: notify employee and relevant manager
  // according to policy." The employee portal is enabled, so the employee
  // gets notified too — only if they have a login account.
  const teamLeadEmployeeId = (
    evaluation.assignmentSnapshot as AssignmentSnapshotShape
  ).teamLeadEmployeeId;
  const [employeeUser, teamLeadUser] = await Promise.all([
    prisma.user.findUnique({ where: { employeeId: evaluation.employeeId } }),
    teamLeadEmployeeId
      ? prisma.user.findUnique({ where: { employeeId: teamLeadEmployeeId } })
      : Promise.resolve(null),
  ]);
  await notifyMany(
    [employeeUser?.id, teamLeadUser?.id].filter((v): v is string => !!v),
    {
      type: "EVALUATION_PUBLISHED",
      title: "A review has been published",
      message: "Your performance review for this cycle has been published.",
      link: `/evaluations/${id}/report`,
    },
  );

  return NextResponse.json(evaluation);
}
