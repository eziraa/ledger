"use client";

import Link from "next/link";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EvaluationStatusBadge,
  SectionStatusBadge,
} from "@/components/shared/review-status-badge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import {
  useActiveCycle,
  useEvaluationsForCycle,
} from "@/features/evaluations/hooks";

export function TeamEvaluationsList({ title }: { title: string }) {
  const activeCycleQuery = useActiveCycle();
  const evaluationsQuery = useEvaluationsForCycle(
    activeCycleQuery.data?.cycle?.id,
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>

      {activeCycleQuery.isPending && <LoadingState rows={3} />}
      {activeCycleQuery.isError && (
        <ErrorState
          description={activeCycleQuery.error.message}
          onRetry={() => activeCycleQuery.refetch()}
        />
      )}
      {activeCycleQuery.data && !activeCycleQuery.data.cycle && (
        <EmptyState
          title="No active review cycle"
          description="There is no open review cycle right now. Check back once HR opens one."
        />
      )}

      {activeCycleQuery.data?.cycle && (
        <>
          <p className="text-muted-foreground text-sm">
            Current cycle: {activeCycleQuery.data.cycle.name}
          </p>

          {evaluationsQuery.isPending && <LoadingState rows={3} />}
          {evaluationsQuery.isError && (
            <ErrorState
              description={evaluationsQuery.error.message}
              onRetry={() => evaluationsQuery.refetch()}
            />
          )}
          {evaluationsQuery.data &&
            evaluationsQuery.data.items.length === 0 && (
              <EmptyState
                title="No employees assigned"
                description="You have no employees assigned for this review cycle."
              />
            )}
          {evaluationsQuery.data && evaluationsQuery.data.items.length > 0 && (
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Technical</TableHead>
                    <TableHead>Interpersonal</TableHead>
                    <TableHead>Overall</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {evaluationsQuery.data.items.map((evaluation) => {
                    const technical = evaluation.sections.find(
                      (s) => s.sectionCode === "TECHNICAL",
                    );
                    const interpersonal = evaluation.sections.find(
                      (s) => s.sectionCode === "INTERPERSONAL",
                    );
                    return (
                      <TableRow
                        key={evaluation.id}
                        className="hover:bg-muted/50"
                      >
                        <TableCell>
                          <Link
                            href={`/evaluations/${evaluation.id}`}
                            className="font-medium hover:underline"
                          >
                            {evaluation.employee.firstName}{" "}
                            {evaluation.employee.lastName}
                          </Link>
                        </TableCell>
                        <TableCell>
                          {technical && (
                            <SectionStatusBadge status={technical.status} />
                          )}
                        </TableCell>
                        <TableCell>
                          {interpersonal && (
                            <SectionStatusBadge status={interpersonal.status} />
                          )}
                        </TableCell>
                        <TableCell>
                          <EvaluationStatusBadge status={evaluation.status} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
