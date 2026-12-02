"use client";

import { useQuery } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type { Employee } from "@/features/organization/types";
import type { UserRole } from "@/generated/prisma/client";

export type MeResponse = {
  userId: string;
  email: string;
  displayName: string;
  roles: UserRole[];
  employeeId: string | null;
  employee: Employee | null;
};

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch<MeResponse>("/api/me"),
  });
}
