"use client";

import { format } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import { useMe } from "@/features/me/hooks";

export function MyProfile() {
  const meQuery = useMe();

  if (meQuery.isPending) return <LoadingState />;
  if (meQuery.isError) {
    return (
      <ErrorState
        description={meQuery.error.message}
        onRetry={() => meQuery.refetch()}
      />
    );
  }

  const { employee } = meQuery.data;

  if (!employee) {
    return (
      <EmptyState
        title="No employee record linked"
        description="Your account isn't linked to an employee profile, so there's nothing to show here."
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">My Profile</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {employee.firstName} {employee.lastName}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Job title</span>
            <span>{employee.jobTitle}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Seniority</span>
            <span>{employee.seniorityLevel}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Department</span>
            <span>{employee.department?.name ?? "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Team</span>
            <span>{employee.currentAssignment?.team?.name ?? "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Team Lead</span>
            <span>
              {employee.currentAssignment?.teamLeadEmployee
                ? `${employee.currentAssignment.teamLeadEmployee.firstName} ${employee.currentAssignment.teamLeadEmployee.lastName}`
                : "Unassigned"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Hire date</span>
            <span>{format(new Date(employee.hireDate), "d MMM yyyy")}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
