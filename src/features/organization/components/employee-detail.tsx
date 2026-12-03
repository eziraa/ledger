"use client";

import { format } from "date-fns";
import { UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import { PageHeading } from "@/components/shared/page-heading";
import {
  useEmployee,
  useEmployeeAssignments,
} from "@/features/organization/hooks";
import { AssignTeamDialog } from "@/features/organization/components/assign-team-dialog";
import { AccountPanel } from "@/features/organization/components/account-panel";
import { EditEmployeeDialog } from "@/features/organization/components/edit-employee-dialog";
import { DeleteEmployeeDialog } from "@/features/organization/components/delete-employee-dialog";

function formatDate(value: string | null) {
  if (!value) return "—";
  return format(new Date(value), "d MMM yyyy");
}

export function EmployeeDetail({
  employeeId,
  canManage,
}: {
  employeeId: string;
  canManage: boolean;
}) {
  const employeeQuery = useEmployee(employeeId);
  const assignmentsQuery = useEmployeeAssignments(employeeId);

  if (employeeQuery.isPending) return <LoadingState />;
  if (employeeQuery.isError) {
    return (
      <ErrorState
        description={employeeQuery.error.message}
        onRetry={() => employeeQuery.refetch()}
      />
    );
  }

  const employee = employeeQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <PageHeading
            icon={
              <UserRound
                className="text-muted-foreground size-6 shrink-0"
                aria-hidden
              />
            }
          >
            {employee.firstName} {employee.lastName}
          </PageHeading>
          <p className="text-muted-foreground text-sm">
            {employee.jobTitle} · {employee.seniorityLevel} ·{" "}
            {employee.department?.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={
              employee.employmentStatus === "ACTIVE" ? "default" : "outline"
            }
          >
            {employee.employmentStatus.replace("_", " ")}
          </Badge>
          {canManage && <EditEmployeeDialog employee={employee} />}
          {canManage && <DeleteEmployeeDialog employee={employee} />}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Employment details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Employee number</span>
              <span>{employee.employeeNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Work email</span>
              <span>{employee.workEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Hire date</span>
              <span>{formatDate(employee.hireDate)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Current assignment</CardTitle>
            {canManage && <AssignTeamDialog employeeId={employeeId} />}
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {employee.currentAssignment ? (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Team</span>
                  <span>{employee.currentAssignment.team?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Team Lead</span>
                  <span>
                    {employee.currentAssignment.teamLeadEmployee
                      ? `${employee.currentAssignment.teamLeadEmployee.firstName} ${employee.currentAssignment.teamLeadEmployee.lastName}`
                      : "Unassigned"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Since</span>
                  <span>
                    {formatDate(employee.currentAssignment.effectiveFrom)}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">
                No current team assignment.
              </p>
            )}
          </CardContent>
        </Card>

        {canManage && <AccountPanel employeeId={employeeId} />}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Assignment history</h2>
        {assignmentsQuery.isPending && <LoadingState rows={2} />}
        {assignmentsQuery.data && assignmentsQuery.data.items.length === 0 && (
          <EmptyState title="No assignment history yet" />
        )}
        {assignmentsQuery.data && assignmentsQuery.data.items.length > 0 && (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team</TableHead>
                  <TableHead>Team Lead</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Effective from</TableHead>
                  <TableHead>Effective to</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignmentsQuery.data.items.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>{a.team?.name}</TableCell>
                    <TableCell>
                      {a.teamLeadEmployee
                        ? `${a.teamLeadEmployee.firstName} ${a.teamLeadEmployee.lastName}`
                        : "Unassigned"}
                    </TableCell>
                    <TableCell>
                      {a.assignmentType === "PRIMARY"
                        ? "Primary"
                        : "Additional"}
                    </TableCell>
                    <TableCell>{formatDate(a.effectiveFrom)}</TableCell>
                    <TableCell>
                      {a.effectiveTo ? formatDate(a.effectiveTo) : "Current"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
