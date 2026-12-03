"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { PageHeading } from "@/components/shared/page-heading";
import { useEvaluationsForCycle } from "@/features/evaluations/hooks";
import { useReviewCycles } from "@/features/review-cycles/hooks";

export function TeamEvaluationsList({
  title,
  icon,
}: {
  title: string;
  icon: React.ReactNode;
}) {
  const cyclesQuery = useReviewCycles();
  const [selectedCycleId, setSelectedCycleId] = useState<string | undefined>(
    undefined,
  );
  // Default to the most recent cycle until the user explicitly picks one —
  // computed at render time instead of synced via an effect.
  const cycleId = selectedCycleId ?? cyclesQuery.data?.items[0]?.id;
  const evaluationsQuery = useEvaluationsForCycle(cycleId);

  return (
    <div className="space-y-4">
      <PageHeading icon={icon}>{title}</PageHeading>

      {cyclesQuery.isPending && <LoadingState rows={3} />}
      {cyclesQuery.isError && (
        <ErrorState
          description={cyclesQuery.error.message}
          onRetry={() => cyclesQuery.refetch()}
        />
      )}
      {cyclesQuery.data && cyclesQuery.data.items.length === 0 && (
        <EmptyState
          title="No review cycles yet"
          description="Check back once HR opens a review cycle."
        />
      )}

      {cyclesQuery.data && cyclesQuery.data.items.length > 0 && (
        <>
          <Select value={cycleId} onValueChange={setSelectedCycleId}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select a cycle…" />
            </SelectTrigger>
            <SelectContent>
              {cyclesQuery.data.items.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} ({c.status})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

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
