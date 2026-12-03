"use client";

import { LayoutDashboard } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import { PageHeading } from "@/components/shared/page-heading";
import {
  useActiveCycle,
  useEvaluationsForCycle,
} from "@/features/evaluations/hooks";
import type { EvaluationStatus } from "@/generated/prisma/client";

const SUMMARY_STATUSES: { status: EvaluationStatus; label: string }[] = [
  { status: "NOT_STARTED", label: "Not started" },
  { status: "IN_PROGRESS", label: "In progress" },
  { status: "TEAM_LEAD_SUBMITTED", label: "Awaiting HR review" },
  { status: "RETURNED", label: "Returned" },
  { status: "HR_APPROVED", label: "Approved" },
  { status: "PUBLISHED", label: "Published" },
];

export function HrDashboard() {
  const activeCycleQuery = useActiveCycle();
  const evaluationsQuery = useEvaluationsForCycle(
    activeCycleQuery.data?.cycle?.id,
  );

  if (activeCycleQuery.isPending) return <LoadingState />;
  if (activeCycleQuery.isError) {
    return (
      <ErrorState
        description={activeCycleQuery.error.message}
        onRetry={() => activeCycleQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeading
        icon={
          <LayoutDashboard
            className="text-muted-foreground size-6 shrink-0"
            aria-hidden
          />
        }
      >
        HR Overview
      </PageHeading>

      {!activeCycleQuery.data.cycle && (
        <EmptyState
          title="No active review cycle"
          description="Open a review cycle to start tracking completion."
        />
      )}

      {activeCycleQuery.data.cycle && (
        <>
          <p className="text-muted-foreground text-sm">
            Current cycle: {activeCycleQuery.data.cycle.name}
          </p>

          {evaluationsQuery.isPending && <LoadingState rows={2} />}
          {evaluationsQuery.data && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {SUMMARY_STATUSES.map(({ status, label }) => {
                const count = evaluationsQuery.data.items.filter(
                  (e) => e.status === status,
                ).length;
                return (
                  <Card key={status}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-muted-foreground text-xs font-medium uppercase">
                        {label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <span className="text-2xl font-semibold">{count}</span>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
