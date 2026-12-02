"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type { UserRole } from "@/generated/prisma/client";

export type EmployeeAccount = {
  id: string;
  email: string;
  roles: UserRole[];
  status: "ACTIVE" | "DISABLED";
  mustChangePassword: boolean;
} | null;

export function useEmployeeAccount(employeeId: string) {
  return useQuery({
    queryKey: ["employees", "detail", employeeId, "account"],
    queryFn: () =>
      apiFetch<{ account: EmployeeAccount }>(
        `/api/employees/${employeeId}/account`,
      ),
  });
}

type ProvisionResult =
  | { mode: "password"; email: string }
  | { mode: "link"; email: string; link: string };

export function useProvisionAccount(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      data:
        | { mode: "password"; roles: UserRole[]; password: string }
        | { mode: "link"; roles: UserRole[] },
    ) =>
      apiFetch<ProvisionResult>(`/api/employees/${employeeId}/account`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["employees", "detail", employeeId, "account"],
      });
    },
  });
}
