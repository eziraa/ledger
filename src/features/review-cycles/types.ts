import type { CycleStatus, EvaluationStatus } from "@/generated/prisma/client";

export type ReviewCycle = {
  id: string;
  name: string;
  periodStart: string;
  periodEnd: string;
  opensAt: string;
  dueAt: string;
  closesAt: string;
  status: CycleStatus;
  criteriaSetId: string;
  scoringConfigId: string;
  reopenedReason: string | null;
  reopenedAt: string | null;
  criteriaSet?: { id: string; name: string; _count?: { criteria: number } };
  scoringConfig?: { id: string; name: string; isProvisional: boolean };
  _count?: { evaluations: number };
  progress?: Partial<Record<EvaluationStatus, number>>;
};

export type GenerateEvaluationsResult = {
  created: number;
  alreadyExisted: number;
  skipped: { employeeId: string; employeeName: string; reason: string }[];
};
