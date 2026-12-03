"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";

import { Input } from "@/components/ui/input";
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
import { Badge } from "@/components/ui/badge";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import { PageHeading } from "@/components/shared/page-heading";
import { useDepartments, useEmployees } from "@/features/organization/hooks";
import { CreateEmployeeDialog } from "@/features/organization/components/create-employee-dialog";
import type { EmploymentStatus } from "@/generated/prisma/client";

const EMPLOYMENT_STATUS_LABEL: Record<EmploymentStatus, string> = {
  ACTIVE: "Active",
  ON_LEAVE: "On leave",
  CONTRACTOR: "Contractor",
  TERMINATED: "Terminated",
};

export function EmployeeDirectory({
  canManage,
  title = "Employees",
  icon = (
    <Users className="text-muted-foreground size-6 shrink-0" aria-hidden />
  ),
}: {
  canManage: boolean;
  title?: string;
  icon?: React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const [departmentId, setDepartmentId] = useState<string | undefined>(
    undefined,
  );
  const [employmentStatus, setEmploymentStatus] = useState<
    EmploymentStatus | undefined
  >(undefined);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const departmentsQuery = useDepartments();
  const query = useMemo(
    () => ({
      q: q || undefined,
      departmentId,
      employmentStatus,
      page,
      pageSize,
    }),
    [q, departmentId, employmentStatus, page],
  );
  const employeesQuery = useEmployees(query);

  function resetToFirstPage() {
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeading icon={icon}>{title}</PageHeading>
        {canManage && <CreateEmployeeDialog />}
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Search by name, employee #, or email…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            resetToFirstPage();
          }}
          className="max-w-xs"
        />
        <Select
          value={departmentId ?? "all"}
          onValueChange={(value) => {
            setDepartmentId(value === "all" ? undefined : value);
            resetToFirstPage();
          }}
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
          value={employmentStatus ?? "all"}
          onValueChange={(value) => {
            setEmploymentStatus(
              value === "all" ? undefined : (value as EmploymentStatus),
            );
            resetToFirstPage();
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {Object.entries(EMPLOYMENT_STATUS_LABEL).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {employeesQuery.isPending && <LoadingState />}
      {employeesQuery.isError && (
        <ErrorState
          description={employeesQuery.error.message}
          onRetry={() => employeesQuery.refetch()}
        />
      )}
      {employeesQuery.data && employeesQuery.data.items.length === 0 && (
        <EmptyState
          title="No employees found"
          description="Try adjusting your search or filters."
        />
      )}
      {employeesQuery.data && employeesQuery.data.items.length > 0 && (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Employee #</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Job title</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employeesQuery.data.items.map((employee) => (
                  <TableRow
                    key={employee.id}
                    className="hover:bg-muted/50 cursor-pointer"
                  >
                    <TableCell>
                      <Link
                        href={`/employees/${employee.id}`}
                        className="font-medium hover:underline"
                      >
                        {employee.firstName} {employee.lastName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {employee.employeeNumber}
                    </TableCell>
                    <TableCell>{employee.department?.name ?? "—"}</TableCell>
                    <TableCell>
                      {employee.currentAssignment?.team?.name ?? "—"}
                    </TableCell>
                    <TableCell>{employee.jobTitle}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          employee.employmentStatus === "ACTIVE"
                            ? "default"
                            : "outline"
                        }
                      >
                        {EMPLOYMENT_STATUS_LABEL[employee.employmentStatus]}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationControls
            page={employeesQuery.data.page}
            pageSize={employeesQuery.data.pageSize}
            total={employeesQuery.data.total}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
