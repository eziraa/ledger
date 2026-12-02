import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { prisma } from "@/lib/db";
import { canReadEvaluation } from "@/features/evaluations/authorization";
import { EvaluationDetailView } from "@/features/evaluations/components/evaluation-detail-view";
import { notFound } from "next/navigation";

export default async function EvaluationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireAuthContext();
  const { id } = await params;

  const evaluation = await prisma.evaluation.findUnique({
    where: { id },
    select: { employeeId: true, status: true, assignmentSnapshot: true },
  });
  if (!evaluation) notFound();
  if (!canReadEvaluation(ctx, evaluation)) return <ForbiddenState />;

  return (
    <EvaluationDetailView
      evaluationId={id}
      canReturn={ctx.permissions.has("evaluation.return")}
      canManageHr={ctx.permissions.has("evaluation.write.hr")}
      canRevise={ctx.permissions.has("evaluation.revise")}
      isSelf={ctx.employeeId === evaluation.employeeId}
    />
  );
}
