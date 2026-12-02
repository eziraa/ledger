"use client";

import { EvaluationStatusBadge } from "@/components/shared/review-status-badge";
import { ErrorState, LoadingState } from "@/components/shared/data-states";
import { useEvaluation } from "@/features/evaluations/hooks";
import { SectionForm } from "@/features/evaluations/components/section-form";
import { HrReviewSummary } from "@/features/evaluations/components/hr-review-summary";
import { CoachingActionsPanel } from "@/features/evaluations/components/coaching-actions-panel";
import { InterventionsPanel } from "@/features/evaluations/components/interventions-panel";

export function EvaluationDetailView({
  evaluationId,
  canReturn,
  canManageHr,
}: {
  evaluationId: string;
  canReturn: boolean;
  canManageHr: boolean;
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

      {canManageHr && <HrReviewSummary evaluation={evaluation} />}

      <div className="space-y-10">
        {evaluation.sections.map((section) => (
          <SectionForm
            key={section.id}
            evaluationId={evaluation.id}
            section={section}
            canReturn={canReturn}
          />
        ))}
      </div>

      {canManageHr && (
        <div className="grid gap-4 md:grid-cols-2">
          <CoachingActionsPanel evaluationId={evaluation.id} />
          <InterventionsPanel evaluationId={evaluation.id} />
        </div>
      )}
    </div>
  );
}
