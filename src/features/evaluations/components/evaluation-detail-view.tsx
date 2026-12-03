"use client";

import Link from "next/link";
import { FileText, ClipboardList } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { EvaluationStatusBadge } from "@/components/shared/review-status-badge";
import { ErrorState, LoadingState } from "@/components/shared/data-states";
import { PageHeading } from "@/components/shared/page-heading";
import { useEvaluation } from "@/features/evaluations/hooks";
import { SectionForm } from "@/features/evaluations/components/section-form";
import { HrReviewSummary } from "@/features/evaluations/components/hr-review-summary";
import { CoachingActionsPanel } from "@/features/evaluations/components/coaching-actions-panel";
import { InterventionsPanel } from "@/features/evaluations/components/interventions-panel";
import { RevisionControl } from "@/features/evaluations/components/revision-control";
import { AcknowledgeButton } from "@/features/evaluations/components/acknowledge-button";

export function EvaluationDetailView({
  evaluationId,
  canReturn,
  canManageHr,
  canRevise,
  isSelf,
}: {
  evaluationId: string;
  canReturn: boolean;
  canManageHr: boolean;
  canRevise: boolean;
  isSelf: boolean;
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
  const isPublishedOrLater =
    evaluation.status === "PUBLISHED" || evaluation.status === "ACKNOWLEDGED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <PageHeading
            icon={
              <ClipboardList
                className="text-muted-foreground size-6 shrink-0"
                aria-hidden
              />
            }
          >
            {evaluation.employee.firstName} {evaluation.employee.lastName}
          </PageHeading>
          <p className="text-muted-foreground text-sm">
            {evaluation.assignmentSnapshot.jobTitle} ·{" "}
            {evaluation.assignmentSnapshot.teamName} ·{" "}
            {evaluation.reviewCycle.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <EvaluationStatusBadge status={evaluation.status} />
          {isPublishedOrLater && (
            <Button variant="outline" size="sm" asChild>
              <Link
                href={`/evaluations/${evaluationId}/report`}
                target="_blank"
              >
                <FileText className="size-4" /> View ledger report
              </Link>
            </Button>
          )}
        </div>
      </div>

      {evaluation.supersededBy && (
        <Alert>
          <AlertTitle>This version has been superseded</AlertTitle>
          <AlertDescription>
            A correction revision was created.{" "}
            <Link
              href={`/evaluations/${evaluation.supersededBy.id}`}
              className="underline"
            >
              View the current version
            </Link>
            .
          </AlertDescription>
        </Alert>
      )}

      {isSelf && evaluation.status === "PUBLISHED" && (
        <Alert>
          <AlertTitle>Your review has been published</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>
              Acknowledging confirms receipt — it does not imply agreement with
              the contents.
            </span>
            <AcknowledgeButton evaluationId={evaluationId} />
          </AlertDescription>
        </Alert>
      )}

      {canManageHr && <HrReviewSummary evaluation={evaluation} />}

      {canRevise && isPublishedOrLater && !evaluation.supersededBy && (
        <div className="flex justify-end">
          <RevisionControl evaluationId={evaluationId} />
        </div>
      )}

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
