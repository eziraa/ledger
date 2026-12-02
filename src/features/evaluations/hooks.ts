"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type {
  EvaluationDetail,
  EvaluationListItem,
  EvaluationSection,
} from "@/features/evaluations/types";
import type { ReviewCycle } from "@/features/review-cycles/types";

export function useActiveCycle() {
  return useQuery({
    queryKey: ["review-cycles", "active"],
    queryFn: () =>
      apiFetch<{ cycle: ReviewCycle | null }>("/api/review-cycles/active"),
  });
}

export function useEvaluationsForCycle(reviewCycleId: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", "list", reviewCycleId],
    queryFn: () =>
      apiFetch<{ items: EvaluationListItem[] }>(
        `/api/evaluations?reviewCycleId=${reviewCycleId}`,
      ),
    enabled: !!reviewCycleId,
  });
}

export function useEvaluation(id: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", "detail", id],
    queryFn: () => apiFetch<EvaluationDetail>(`/api/evaluations/${id}`),
    enabled: !!id,
  });
}

type RatingInput = {
  criterionId: string;
  rating: number | null;
  comment: string | null;
  evidenceUrl?: string | null;
};

export function useSaveDraft(evaluationId: string, sectionCode: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ratings: RatingInput[]) =>
      apiFetch<EvaluationSection>(
        `/api/evaluations/${evaluationId}/sections/${sectionCode}/draft`,
        {
          method: "PUT",
          body: JSON.stringify({ ratings }),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["evaluations", "detail", evaluationId],
      });
    },
  });
}

export function useSubmitSection(evaluationId: string, sectionCode: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<EvaluationDetail>(
        `/api/evaluations/${evaluationId}/sections/${sectionCode}/submit`,
        {
          method: "POST",
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["evaluations", "detail", evaluationId],
      });
      queryClient.invalidateQueries({ queryKey: ["evaluations", "list"] });
    },
  });
}

export function useReturnSection(evaluationId: string, sectionCode: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      apiFetch<EvaluationDetail>(
        `/api/evaluations/${evaluationId}/sections/${sectionCode}/return`,
        {
          method: "POST",
          body: JSON.stringify({ reason }),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["evaluations", "detail", evaluationId],
      });
      queryClient.invalidateQueries({ queryKey: ["evaluations", "list"] });
    },
  });
}
