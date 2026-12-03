"use client";

import { Building2 } from "lucide-react";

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
import { useDepartments, useTeams } from "@/features/organization/hooks";
import { CreateDepartmentDialog } from "@/features/organization/components/create-department-dialog";
import { CreateTeamDialog } from "@/features/organization/components/create-team-dialog";
import { PageHeading } from "@/components/shared/page-heading";

export function OrganizationManager() {
  const departmentsQuery = useDepartments();
  const teamsQuery = useTeams();

  return (
    <div className="space-y-6">
      <PageHeading
        icon={
          <Building2
            className="text-muted-foreground size-6 shrink-0"
            aria-hidden
          />
        }
      >
        Departments & Teams
      </PageHeading>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Departments</CardTitle>
          <CreateDepartmentDialog />
        </CardHeader>
        <CardContent>
          {departmentsQuery.isPending && <LoadingState rows={3} />}
          {departmentsQuery.isError && (
            <ErrorState
              description={departmentsQuery.error.message}
              onRetry={() => departmentsQuery.refetch()}
            />
          )}
          {departmentsQuery.data &&
            departmentsQuery.data.items.length === 0 && (
              <EmptyState title="No departments yet" />
            )}
          {departmentsQuery.data && departmentsQuery.data.items.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departmentsQuery.data.items.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {d.code}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={d.status === "ACTIVE" ? "default" : "outline"}
                      >
                        {d.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Teams</CardTitle>
          <CreateTeamDialog />
        </CardHeader>
        <CardContent>
          {teamsQuery.isPending && <LoadingState rows={3} />}
          {teamsQuery.isError && (
            <ErrorState
              description={teamsQuery.error.message}
              onRetry={() => teamsQuery.refetch()}
            />
          )}
          {teamsQuery.data && teamsQuery.data.items.length === 0 && (
            <EmptyState title="No teams yet" />
          )}
          {teamsQuery.data && teamsQuery.data.items.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teamsQuery.data.items.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {t.code}
                    </TableCell>
                    <TableCell>{t.department?.name}</TableCell>
                    <TableCell>
                      <Badge
                        variant={t.status === "ACTIVE" ? "default" : "outline"}
                      >
                        {t.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
