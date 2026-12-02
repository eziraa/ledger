"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type {
  EvaluationDetail,
  EvaluationListItem,
  EvaluationReport,
  EvaluationSection,
  MyEvaluation,
} from "@/features/evaluations/types";
import type { ReviewCycle } from "@/features/review-cycles/types";

export function useActiveCycle() {
  return useQuery({
    queryKey: ["review-cycles", "active"],
    queryFn: () =>
      apiFetch<{ cycle: ReviewCycle | null }>("/api/review-cycles/active"),
  });
}

export type EvaluationListFilters = {
  status?: string;
  departmentId?: string;
  q?: string;
};

export function useEvaluationsForCycle(
  reviewCycleId: string | undefined,
  filters: EvaluationListFilters = {},
) {
  const params = new URLSearchParams({ reviewCycleId: reviewCycleId ?? "" });
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  return useQuery({
    queryKey: ["evaluations", "list", reviewCycleId, filters],
    queryFn: () =>
      apiFetch<{ items: EvaluationListItem[] }>(
        `/api/evaluations?${params.toString()}`,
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

export function useEvaluationReport(id: string | undefined) {
  return useQuery({
    queryKey: ["evaluations", "report", id],
    queryFn: () => apiFetch<EvaluationReport>(`/api/evaluations/${id}/report`),
    enabled: !!id,
  });
}

export function useAcknowledgeEvaluation(evaluationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch(`/api/evaluations/${evaluationId}/acknowledge`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evaluations"] });
      queryClient.invalidateQueries({ queryKey: ["me", "evaluations"] });
    },
  });
}

export function useCreateRevision(evaluationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      apiFetch<EvaluationDetail>(`/api/evaluations/${evaluationId}/revisions`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evaluations"] });
    },
  });
}

export function useMyEvaluations() {
  return useQuery({
    queryKey: ["me", "evaluations"],
    queryFn: () => apiFetch<{ items: MyEvaluation[] }>("/api/me/evaluations"),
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

export function useApproveEvaluation(evaluationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<EvaluationDetail>(`/api/evaluations/${evaluationId}/approve`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["evaluations", "detail", evaluationId],
      });
      queryClient.invalidateQueries({ queryKey: ["evaluations", "list"] });
    },
  });
}

export function usePublishEvaluation(evaluationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<EvaluationDetail>(`/api/evaluations/${evaluationId}/publish`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["evaluations", "detail", evaluationId],
      });
      queryClient.invalidateQueries({ queryKey: ["evaluations", "list"] });
    },
  });
}

export type CoachingAction = {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  status: string;
  visibility: string;
  createdAt: string;
};

export function useCoachingActions(evaluationId: string) {
  return useQuery({
    queryKey: ["evaluations", "detail", evaluationId, "coaching-actions"],
    queryFn: () =>
      apiFetch<{ items: CoachingAction[] }>(
        `/api/evaluations/${evaluationId}/coaching-actions`,
      ),
  });
}

export function useCreateCoachingAction(evaluationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      title: string;
      description: string;
      dueDate?: string | null;
    }) =>
      apiFetch<CoachingAction>(
        `/api/evaluations/${evaluationId}/coaching-actions`,
        {
          method: "POST",
          body: JSON.stringify(data),
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["evaluations", "detail", evaluationId, "coaching-actions"],
      });
    },
  });
}

export type Intervention = {
  id: string;
  concernStatus: string;
  details: string | null;
  followUpDate: string | null;
  createdAt: string;
};

export function useInterventions(evaluationId: string) {
  return useQuery({
    queryKey: ["evaluations", "detail", evaluationId, "interventions"],
    queryFn: () =>
      apiFetch<{ items: Intervention[] }>(
        `/api/evaluations/${evaluationId}/interventions`,
      ),
  });
}

export function useCreateIntervention(evaluationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { concernStatus: string; details?: string | null }) =>
      apiFetch<Intervention>(`/api/evaluations/${evaluationId}/interventions`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["evaluations", "detail", evaluationId, "interventions"],
      });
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
