"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { EvaluationStatusBadge } from "@/components/shared/review-status-badge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import { PageHeading } from "@/components/shared/page-heading";
import { useReviewCycles } from "@/features/review-cycles/hooks";
import { useEvaluationsForCycle } from "@/features/evaluations/hooks";

export function ReportsBrowser({
  title,
  icon,
}: {
  title: string;
  icon: React.ReactNode;
}) {
  const cyclesQuery = useReviewCycles();
  const [selectedCycleId, setCycleId] = useState<string | undefined>(undefined);
  // Default to the most recent cycle until the user explicitly picks one —
  // computed at render time instead of synced via an effect.
  const cycleId = selectedCycleId ?? cyclesQuery.data?.items[0]?.id;

  const evaluationsQuery = useEvaluationsForCycle(cycleId);

  return (
    <div className="space-y-4">
      <PageHeading icon={icon}>{title}</PageHeading>

      {cyclesQuery.isPending && <LoadingState rows={2} />}
      {cyclesQuery.isError && (
        <ErrorState
          description={cyclesQuery.error.message}
          onRetry={() => cyclesQuery.refetch()}
        />
      )}
      {cyclesQuery.data && cyclesQuery.data.items.length === 0 && (
        <EmptyState title="No review cycles yet" />
      )}

      {cyclesQuery.data && cyclesQuery.data.items.length > 0 && (
        <>
          <Select value={cycleId} onValueChange={setCycleId}>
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

          {evaluationsQuery.isPending && <LoadingState />}
          {evaluationsQuery.isError && (
            <ErrorState
              description={evaluationsQuery.error.message}
              onRetry={() => evaluationsQuery.refetch()}
            />
          )}
          {evaluationsQuery.data &&
            evaluationsQuery.data.items.length === 0 && (
              <EmptyState title="No evaluations in this cycle" />
            )}
          {evaluationsQuery.data && evaluationsQuery.data.items.length > 0 && (
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Report</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {evaluationsQuery.data.items.map((evaluation) => (
                    <TableRow key={evaluation.id}>
                      <TableCell className="font-medium">
                        {evaluation.employee.firstName}{" "}
                        {evaluation.employee.lastName}
                      </TableCell>
                      <TableCell>
                        <EvaluationStatusBadge status={evaluation.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" asChild>
                          <Link
                            href={`/evaluations/${evaluation.id}/report`}
                            target="_blank"
                          >
                            <FileText className="size-4" /> View
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
