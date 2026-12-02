import type {
  CriteriaSetStatus,
  SectionCode,
  SectionOwnerRole,
} from "@/generated/prisma/client";

export type KpiCriterion = {
  id: string;
  criteriaSetId: string;
  code: string;
  sectionCode: SectionCode;
  ownerRole: SectionOwnerRole;
  name: string;
  description: string;
  maxPoints: string;
  required: boolean;
  commentRequired: boolean;
  evidenceRequired: boolean;
  active: boolean;
  displayOrder: number;
};

export type CriteriaSet = {
  id: string;
  name: string;
  status: CriteriaSetStatus;
  createdAt: string;
  publishedAt: string | null;
  _count?: { criteria: number };
  criteria?: KpiCriterion[];
};

export type ScoringConfig = {
  id: string;
  name: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isProvisional: boolean;
  roundingPrecision: number;
  allowPublishWithMissingCriteria: boolean;
  createdAt: string;
};
