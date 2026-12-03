"use client";

import Link from "next/link";
import { format } from "date-fns";
import { FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EvaluationStatusBadge } from "@/components/shared/review-status-badge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import { PageHeading } from "@/components/shared/page-heading";
import { useMyEvaluations } from "@/features/evaluations/hooks";
import { AcknowledgeButton } from "@/features/evaluations/components/acknowledge-button";
import type { MyEvaluation } from "@/features/evaluations/types";

export function MyEvaluationsList({
  title,
  mode,
  icon,
}: {
  title: string;
  mode: "latest" | "history" | "acknowledgements";
  icon: React.ReactNode;
}) {
  const myEvaluationsQuery = useMyEvaluations();

  if (myEvaluationsQuery.isPending) return <LoadingState />;
  if (myEvaluationsQuery.isError) {
    return (
      <ErrorState
        description={myEvaluationsQuery.error.message}
        onRetry={() => myEvaluationsQuery.refetch()}
      />
    );
  }

  let evaluations = myEvaluationsQuery.data.items;
  if (mode === "latest") evaluations = evaluations.slice(0, 1);

  return (
    <div className="space-y-4">
      <PageHeading icon={icon}>{title}</PageHeading>

      {evaluations.length === 0 && (
        <EmptyState
          title="No published reviews yet"
          description="Your published reviews will appear here once HR finalizes them."
        />
      )}

      <div className="space-y-3">
        {evaluations.map((evaluation: MyEvaluation) => (
          <Card key={evaluation.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">
                {evaluation.reviewCycle.name}
              </CardTitle>
              <EvaluationStatusBadge status={evaluation.status} />
            </CardHeader>
            <CardContent className="flex items-center justify-between text-sm">
              <div>
                {evaluation.overallPoints !== null ? (
                  <p>
                    Cumulative rating: {evaluation.overallPoints} /{" "}
                    {evaluation.overallMaxPoints} (
                    {evaluation.overallPercentage}%)
                  </p>
                ) : (
                  <p className="text-muted-foreground">Pending</p>
                )}
                {evaluation.acknowledgement && (
                  <p className="text-muted-foreground">
                    Acknowledged{" "}
                    {format(
                      new Date(evaluation.acknowledgement.acknowledgedAt),
                      "d MMM yyyy",
                    )}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {mode === "acknowledgements" &&
                  evaluation.status === "PUBLISHED" &&
                  !evaluation.acknowledgement && (
                    <AcknowledgeButton evaluationId={evaluation.id} />
                  )}
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={`/evaluations/${evaluation.id}/report`}
                    target="_blank"
                  >
                    <FileText className="size-4" /> View report
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
