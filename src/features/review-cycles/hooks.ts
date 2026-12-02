"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type {
  GenerateEvaluationsResult,
  ReviewCycle,
} from "@/features/review-cycles/types";

const KEYS = {
  all: ["review-cycles"] as const,
  detail: (id: string) => ["review-cycles", id] as const,
};

export function useReviewCycles() {
  return useQuery({
    queryKey: KEYS.all,
    queryFn: () => apiFetch<{ items: ReviewCycle[] }>("/api/review-cycles"),
  });
}

export function useReviewCycle(id: string | undefined) {
  return useQuery({
    queryKey: KEYS.detail(id ?? ""),
    queryFn: () => apiFetch<ReviewCycle>(`/api/review-cycles/${id}`),
    enabled: !!id,
  });
}

export function useCreateReviewCycle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiFetch<ReviewCycle>("/api/review-cycles", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.all }),
  });
}

function useCycleAction(id: string, action: "open" | "close" | "archive") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<
        | ReviewCycle
        | { cycle: ReviewCycle; generation: GenerateEvaluationsResult }
      >(`/api/review-cycles/${id}/${action}`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.all });
      queryClient.invalidateQueries({ queryKey: KEYS.detail(id) });
    },
  });
}

export function useOpenCycle(id: string) {
  return useCycleAction(id, "open");
}
export function useCloseCycle(id: string) {
  return useCycleAction(id, "close");
}
export function useArchiveCycle(id: string) {
  return useCycleAction(id, "archive");
}

export function useReopenCycle(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      apiFetch<ReviewCycle>(`/api/review-cycles/${id}/reopen`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.all });
      queryClient.invalidateQueries({ queryKey: KEYS.detail(id) });
    },
  });
}
