import type {
  EvaluationStatus,
  SectionCode,
  SectionStatus,
} from "@/generated/prisma/client";
import type { KpiCriterion } from "@/features/criteria/types";

export type CriterionRating = {
  id: string;
  evaluationSectionId: string;
  criterionId: string;
  criterion: KpiCriterion;
  rating: number | null;
  calculatedPoints: string | null;
  comment: string | null;
  evidenceUrl: string | null;
  ratedAt: string | null;
};

export type EvaluationSection = {
  id: string;
  sectionCode: SectionCode;
  ownerRole: "TEAM_LEAD" | "HR";
  status: SectionStatus;
  submittedAt: string | null;
  returnedAt: string | null;
  returnReason: string | null;
  ratings: CriterionRating[];
};

export type EvaluationListItem = {
  id: string;
  employeeId: string;
  status: EvaluationStatus;
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeNumber: string;
    department?: { id: string; name: string };
  };
  sections: { sectionCode: SectionCode; status: SectionStatus }[];
};

export type EvaluationDetail = {
  id: string;
  employeeId: string;
  reviewCycleId: string;
  status: EvaluationStatus;
  overallPoints: string | null;
  overallMaxPoints: string | null;
  overallPercentage: string | null;
  assignmentSnapshot: {
    departmentName: string;
    teamName: string;
    teamLeadName: string | null;
    jobTitle: string;
    seniorityLevel: string;
  };
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeNumber: string;
    jobTitle: string;
  };
  reviewCycle: {
    id: string;
    name: string;
    status: string;
    scoringConfig: { isProvisional: boolean };
  };
  sections: EvaluationSection[];
};
