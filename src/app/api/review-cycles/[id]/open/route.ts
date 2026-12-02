import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { notifyMany } from "@/lib/notifications";
import { generateEvaluationsForCycle } from "@/features/review-cycles/generate-evaluations";

type AssignmentSnapshotShape = { teamLeadEmployeeId: string | null };

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("cycle.manage")) return apiErrors.forbidden();

  const { id } = await params;
  const before = await prisma.reviewCycle.findUnique({ where: { id } });
  if (!before) return apiErrors.notFound();
  if (before.status !== "DRAFT") {
    return apiErrors.conflict(
      `Cannot open a cycle in ${before.status} status.`,
    );
  }

  const cycle = await prisma.reviewCycle.update({
    where: { id },
    data: { status: "OPEN" },
  });
  const generation = await generateEvaluationsForCycle(id);

  await recordAuditEvent({
    actorId: ctx.userId,
    action: "reviewCycle.open",
    entityType: "ReviewCycle",
    entityId: cycle.id,
    before,
    after: cycle,
    metadata: generation,
  });

  // Notify every Team Lead who now has at least one evaluation in this
  // cycle, plus all active HR users (docs/04 section 7: "Cycle opened:
  // notify relevant Team Leads and HR").
  const evaluations = await prisma.evaluation.findMany({
    where: { reviewCycleId: id },
    select: { assignmentSnapshot: true },
  });
  const teamLeadEmployeeIds = [
    ...new Set(
      evaluations
        .map(
          (e) =>
            (e.assignmentSnapshot as AssignmentSnapshotShape)
              .teamLeadEmployeeId,
        )
        .filter((v): v is string => !!v),
    ),
  ];
  const [teamLeadUsers, hrUsers] = await Promise.all([
    teamLeadEmployeeIds.length > 0
      ? prisma.user.findMany({
          where: { employeeId: { in: teamLeadEmployeeIds }, status: "ACTIVE" },
        })
      : Promise.resolve([]),
    prisma.user.findMany({
      where: {
        roles: { hasSome: ["HR_ADMIN", "HR_REVIEWER"] },
        status: "ACTIVE",
      },
    }),
  ]);
  await notifyMany(
    [...teamLeadUsers.map((u) => u.id), ...hrUsers.map((u) => u.id)],
    {
      type: "CYCLE_OPENED",
      title: `Review cycle opened: ${cycle.name}`,
      message: `${cycle.name} is now open. ${generation.created} evaluation(s) were generated.`,
      link: "/review-cycles",
    },
  );

  return NextResponse.json({ cycle, generation });
}
