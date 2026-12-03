"use client";

import Link from "next/link";
import { format } from "date-fns";
import { CalendarClock } from "lucide-react";

import { PageHeading } from "@/components/shared/page-heading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CycleStatusBadge } from "@/components/shared/review-status-badge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import { useReviewCycles } from "@/features/review-cycles/hooks";
import { CreateReviewCycleDialog } from "@/features/review-cycles/components/create-review-cycle-dialog";
import { CycleRowActions } from "@/features/review-cycles/components/cycle-row-actions";

export function ReviewCyclesList() {
  const cyclesQuery = useReviewCycles();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageHeading
          icon={
            <CalendarClock
              className="text-muted-foreground size-6 shrink-0"
              aria-hidden
            />
          }
        >
          Review Cycles
        </PageHeading>
        <CreateReviewCycleDialog />
      </div>

      {cyclesQuery.isPending && <LoadingState />}
      {cyclesQuery.isError && (
        <ErrorState
          description={cyclesQuery.error.message}
          onRetry={() => cyclesQuery.refetch()}
        />
      )}
      {cyclesQuery.data && cyclesQuery.data.items.length === 0 && (
        <EmptyState
          title="No review cycles yet"
          description="Create one to get started."
        />
      )}
      {cyclesQuery.data && cyclesQuery.data.items.length > 0 && (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Evaluations</TableHead>
                <TableHead>Scoring</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cyclesQuery.data.items.map((cycle) => (
                <TableRow key={cycle.id}>
                  <TableCell>
                    <Link
                      href={`/review-cycles/${cycle.id}`}
                      className="font-medium hover:underline"
                    >
                      {cycle.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(cycle.periodStart), "d MMM")} –{" "}
                    {format(new Date(cycle.periodEnd), "d MMM yyyy")}
                  </TableCell>
                  <TableCell>
                    <CycleStatusBadge status={cycle.status} />
                  </TableCell>
                  <TableCell>{cycle._count?.evaluations ?? 0}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {cycle.scoringConfig?.isProvisional
                      ? "Provisional"
                      : cycle.scoringConfig?.name}
                  </TableCell>
                  <TableCell>
                    <CycleRowActions cycle={cycle} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
