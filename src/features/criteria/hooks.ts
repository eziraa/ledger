"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type {
  CriteriaSet,
  KpiCriterion,
  ScoringConfig,
} from "@/features/criteria/types";

export function useCriteriaSets() {
  return useQuery({
    queryKey: ["criteria-sets"],
    queryFn: () => apiFetch<{ items: CriteriaSet[] }>("/api/criteria-sets"),
  });
}

export function useCriteriaSet(id: string | undefined) {
  return useQuery({
    queryKey: ["criteria-sets", id],
    queryFn: () => apiFetch<CriteriaSet>(`/api/criteria-sets/${id}`),
    enabled: !!id,
  });
}

export function useScoringConfigs() {
  return useQuery({
    queryKey: ["scoring-configs"],
    queryFn: () => apiFetch<{ items: ScoringConfig[] }>("/api/scoring-configs"),
  });
}

export function useCreateCriteriaSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; cloneFromId?: string }) =>
      apiFetch<CriteriaSet>("/api/criteria-sets", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["criteria-sets"] }),
  });
}

export function usePublishCriteriaSet(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<CriteriaSet>(`/api/criteria-sets/${id}/publish`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["criteria-sets"] });
      queryClient.invalidateQueries({ queryKey: ["criteria-sets", id] });
    },
  });
}

export function useUpdateCriterion(criteriaSetId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      criterionId,
      data,
    }: {
      criterionId: string;
      data: Record<string, unknown>;
    }) =>
      apiFetch<KpiCriterion>(
        `/api/criteria-sets/${criteriaSetId}/criteria/${criterionId}`,
        {
          method: "PATCH",
          body: JSON.stringify(data),
        },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["criteria-sets", criteriaSetId],
      }),
  });
}

export function useCreateScoringConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      roundingPrecision: number;
      allowPublishWithMissingCriteria: boolean;
    }) =>
      apiFetch<ScoringConfig>("/api/scoring-configs", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["scoring-configs"] }),
  });
}
