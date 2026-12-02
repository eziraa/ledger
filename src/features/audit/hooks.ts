"use client";

import { useQuery } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type { AuditEventItem } from "@/features/audit/types";

export type AuditEventFilters = {
  actorEmail?: string;
  entityType?: string;
  action?: string;
  page: number;
  pageSize: number;
};

export function useAuditEvents(filters: AuditEventFilters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return useQuery({
    queryKey: ["audit-events", filters],
    queryFn: () =>
      apiFetch<{
        items: AuditEventItem[];
        total: number;
        page: number;
        pageSize: number;
      }>(`/api/audit-events?${params.toString()}`),
    placeholderData: (previous) => previous,
  });
}
