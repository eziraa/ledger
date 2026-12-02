import { notFound } from "next/navigation";

import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { prisma } from "@/lib/db";
import { canReadEvaluation } from "@/features/evaluations/authorization";
import { LedgerReport } from "@/features/evaluations/components/ledger-report";

export default async function EvaluationReportPage({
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
  if (!canReadEvaluation(ctx, evaluation)) {
    return (
      <div className="p-8">
        <ForbiddenState />
      </div>
    );
  }

  return <LedgerReport evaluationId={id} />;
}
