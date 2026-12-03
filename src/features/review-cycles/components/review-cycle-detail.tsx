"use client";

import { format } from "date-fns";
import { CalendarClock } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CycleStatusBadge } from "@/components/shared/review-status-badge";
import { ErrorState, LoadingState } from "@/components/shared/data-states";
import { PageHeading } from "@/components/shared/page-heading";
import { useReviewCycle } from "@/features/review-cycles/hooks";
import { CycleRowActions } from "@/features/review-cycles/components/cycle-row-actions";
import type { EvaluationStatus } from "@/generated/prisma/client";

const STATUS_LABEL: Record<EvaluationStatus, string> = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  TEAM_LEAD_SUBMITTED: "Submitted to HR",
  HR_REVIEW: "HR review",
  RETURNED: "Returned",
  HR_APPROVED: "Approved",
  PUBLISHED: "Published",
  ACKNOWLEDGED: "Acknowledged",
};

export function ReviewCycleDetail({ id }: { id: string }) {
  const cycleQuery = useReviewCycle(id);

  if (cycleQuery.isPending) return <LoadingState />;
  if (cycleQuery.isError) {
    return (
      <ErrorState
        description={cycleQuery.error.message}
        onRetry={() => cycleQuery.refetch()}
      />
    );
  }

  const cycle = cycleQuery.data;
  const total = Object.values(cycle.progress ?? {}).reduce(
    (sum, n) => sum + (n ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <PageHeading
            icon={
              <CalendarClock
                className="text-muted-foreground size-6 shrink-0"
                aria-hidden
              />
            }
          >
            {cycle.name}
          </PageHeading>
          <p className="text-muted-foreground text-sm">
            {format(new Date(cycle.periodStart), "d MMM yyyy")} –{" "}
            {format(new Date(cycle.periodEnd), "d MMM yyyy")} · Due{" "}
            {format(new Date(cycle.dueAt), "d MMM yyyy")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CycleStatusBadge status={cycle.status} />
          <CycleRowActions cycle={cycle} />
        </div>
      </div>

      {cycle.reopenedReason && (
        <Card>
          <CardContent className="pt-6 text-sm">
            <span className="text-muted-foreground">Reopened:</span>{" "}
            {cycle.reopenedReason}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Criteria set</span>
              <span>{cycle.criteriaSet?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Scoring config</span>
              <span>
                {cycle.scoringConfig?.name}
                {cycle.scoringConfig?.isProvisional && " (provisional)"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total evaluations</span>
              <span>{cycle._count?.evaluations ?? total}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {total === 0 ? (
              <p className="text-muted-foreground">
                No evaluations yet — open the cycle to generate them.
              </p>
            ) : (
              Object.entries(cycle.progress ?? {}).map(([status, count]) => (
                <div key={status} className="flex justify-between">
                  <span className="text-muted-foreground">
                    {STATUS_LABEL[status as EvaluationStatus]}
                  </span>
                  <span>{count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
