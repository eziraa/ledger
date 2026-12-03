"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import { organizationKeys } from "@/features/organization/query-keys";
import type {
  Department,
  Employee,
  EmployeeAssignment,
  PaginatedResult,
  Team,
} from "@/features/organization/types";
import type { EmployeeListQuery } from "@/features/organization/schemas";

export function useDepartments() {
  return useQuery({
    queryKey: organizationKeys.departments(),
    queryFn: () => apiFetch<{ items: Department[] }>("/api/departments"),
  });
}

export function useTeams(departmentId?: string) {
  return useQuery({
    queryKey: organizationKeys.teams(departmentId),
    queryFn: () =>
      apiFetch<{ items: Team[] }>(
        `/api/teams${departmentId ? `?departmentId=${departmentId}` : ""}`,
      ),
  });
}

export function useEmployees(query: Partial<EmployeeListQuery>) {
  const params = new URLSearchParams(
    Object.entries(query).filter(([, v]) => v !== undefined && v !== "") as [
      string,
      string,
    ][],
  );
  return useQuery({
    queryKey: organizationKeys.employees.list(query),
    queryFn: () =>
      apiFetch<PaginatedResult<Employee>>(
        `/api/employees?${params.toString()}`,
      ),
    placeholderData: (previous) => previous,
  });
}

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: organizationKeys.employees.detail(id ?? ""),
    queryFn: () => apiFetch<Employee>(`/api/employees/${id}`),
    enabled: !!id,
  });
}

export function useEmployeeAssignments(id: string | undefined) {
  return useQuery({
    queryKey: organizationKeys.employees.assignments(id ?? ""),
    queryFn: () =>
      apiFetch<{ items: EmployeeAssignment[] }>(
        `/api/employees/${id}/assignments`,
      ),
    enabled: !!id,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; code: string }) =>
      apiFetch<Department>("/api/departments", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: organizationKeys.departments(),
      });
    },
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; code: string; departmentId: string }) =>
      apiFetch<Team>("/api/teams", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams"] });
    },
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      employeeNumber: string;
      firstName: string;
      lastName: string;
      workEmail: string;
      jobTitle: string;
      seniorityLevel: string;
      hireDate: string;
      departmentId: string;
    }) =>
      apiFetch<Employee>("/api/employees", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: organizationKeys.employees.all(),
      });
    },
  });
}

export function useUpdateEmployee(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiFetch<Employee>(`/api/employees/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: organizationKeys.employees.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: organizationKeys.employees.all(),
      });
    },
  });
}

export type DeleteEmployeeResult = {
  success: true;
  deletedEvaluations: number;
  deletedAssignments: number;
  deletedLoginAccount: boolean;
  otherAssignmentsUnassignedFromThisLead: number;
};

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<DeleteEmployeeResult>(`/api/employees/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: organizationKeys.employees.all(),
      });
    },
  });
}

export function useCreateAssignment(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      teamId: string;
      teamLeadEmployeeId?: string | null;
      assignmentType: "PRIMARY" | "ADDITIONAL";
      effectiveFrom: string;
    }) =>
      apiFetch<EmployeeAssignment>(`/api/employees/${employeeId}/assignments`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: organizationKeys.employees.assignments(employeeId),
      });
      queryClient.invalidateQueries({
        queryKey: organizationKeys.employees.detail(employeeId),
      });
      queryClient.invalidateQueries({
        queryKey: organizationKeys.employees.all(),
      });
    },
  });
}
