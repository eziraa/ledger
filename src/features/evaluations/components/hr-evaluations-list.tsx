"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardList } from "lucide-react";

import { Input } from "@/components/ui/input";
import { PageHeading } from "@/components/shared/page-heading";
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
import { useDepartments } from "@/features/organization/hooks";
import {
  useActiveCycle,
  useEvaluationsForCycle,
} from "@/features/evaluations/hooks";
import type { EvaluationStatus } from "@/generated/prisma/client";

const STATUS_OPTIONS: EvaluationStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "TEAM_LEAD_SUBMITTED",
  "RETURNED",
  "HR_APPROVED",
  "PUBLISHED",
];

export function HrEvaluationsList() {
  const activeCycleQuery = useActiveCycle();
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [departmentId, setDepartmentId] = useState<string | undefined>(
    undefined,
  );
  const [q, setQ] = useState("");
  const departmentsQuery = useDepartments();

  const evaluationsQuery = useEvaluationsForCycle(
    activeCycleQuery.data?.cycle?.id,
    {
      status,
      departmentId,
      q: q || undefined,
    },
  );

  return (
    <div className="space-y-4">
      <PageHeading
        icon={
          <ClipboardList
            className="text-muted-foreground size-6 shrink-0"
            aria-hidden
          />
        }
      >
        Evaluations
      </PageHeading>

      {activeCycleQuery.isPending && <LoadingState rows={3} />}
      {activeCycleQuery.data && !activeCycleQuery.data.cycle && (
        <EmptyState title="No active review cycle" />
      )}

      {activeCycleQuery.data?.cycle && (
        <>
          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="Search employee…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="max-w-xs"
            />
            <Select
              value={departmentId ?? "all"}
              onValueChange={(v) =>
                setDepartmentId(v === "all" ? undefined : v)
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All departments</SelectItem>
                {departmentsQuery.data?.items.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={status ?? "all"}
              onValueChange={(v) => setStatus(v === "all" ? undefined : v)}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s.replaceAll("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {evaluationsQuery.isPending && <LoadingState />}
          {evaluationsQuery.isError && (
            <ErrorState
              description={evaluationsQuery.error.message}
              onRetry={() => evaluationsQuery.refetch()}
            />
          )}
          {evaluationsQuery.data &&
            evaluationsQuery.data.items.length === 0 && (
              <EmptyState title="No evaluations match these filters" />
            )}
          {evaluationsQuery.data && evaluationsQuery.data.items.length > 0 && (
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Technical</TableHead>
                    <TableHead>Interpersonal</TableHead>
                    <TableHead>HR</TableHead>
                    <TableHead>Overall</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {evaluationsQuery.data.items.map((evaluation) => {
                    const byCode = Object.fromEntries(
                      evaluation.sections.map((s) => [s.sectionCode, s.status]),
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
                        <TableCell className="text-muted-foreground">
                          {evaluation.employee.department?.name ?? "—"}
                        </TableCell>
                        <TableCell>
                          {byCode.TECHNICAL && (
                            <SectionStatusBadge status={byCode.TECHNICAL} />
                          )}
                        </TableCell>
                        <TableCell>
                          {byCode.INTERPERSONAL && (
                            <SectionStatusBadge status={byCode.INTERPERSONAL} />
                          )}
                        </TableCell>
                        <TableCell>
                          {byCode.HR_COMPLIANCE && (
                            <SectionStatusBadge status={byCode.HR_COMPLIANCE} />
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
