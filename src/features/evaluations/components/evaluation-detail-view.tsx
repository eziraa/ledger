"use client";

import { EvaluationStatusBadge } from "@/components/shared/review-status-badge";
import { ErrorState, LoadingState } from "@/components/shared/data-states";
import { useEvaluation } from "@/features/evaluations/hooks";
import { SectionForm } from "@/features/evaluations/components/section-form";

export function EvaluationDetailView({
  evaluationId,
}: {
  evaluationId: string;
}) {
  const evaluationQuery = useEvaluation(evaluationId);

  if (evaluationQuery.isPending) return <LoadingState />;
  if (evaluationQuery.isError) {
    return (
      <ErrorState
        description={evaluationQuery.error.message}
        onRetry={() => evaluationQuery.refetch()}
      />
    );
  }

  const evaluation = evaluationQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {evaluation.employee.firstName} {evaluation.employee.lastName}
          </h1>
          <p className="text-muted-foreground text-sm">
            {evaluation.assignmentSnapshot.jobTitle} ·{" "}
            {evaluation.assignmentSnapshot.teamName} ·{" "}
            {evaluation.reviewCycle.name}
          </p>
        </div>
        <EvaluationStatusBadge status={evaluation.status} />
      </div>

      <div className="space-y-10">
        {evaluation.sections.map((section) => (
          <SectionForm
            key={section.id}
            evaluationId={evaluation.id}
            section={section}
          />
        ))}
      </div>
    </div>
  );
}
