import "server-only";

import type {
  EvaluationStatus,
  SectionCode,
  SectionStatus,
} from "@/generated/prisma/client";

/**
 * Coarse-grained overall status derived from section statuses. This covers
 * the Team Lead side of the lifecycle (docs/04 section 2); HR_REVIEW,
 * HR_APPROVED, PUBLISHED, and ACKNOWLEDGED are set explicitly by HR actions
 * in Phase 5/6, never derived here.
 */
export function computeEvaluationStatus(
  sections: { sectionCode: SectionCode; status: SectionStatus }[],
  currentStatus: EvaluationStatus,
): EvaluationStatus {
  // Once HR has moved the review past the Team Lead stage, don't let a
  // Team Lead section save silently regress it — HR actions own those
  // transitions explicitly.
  if (
    currentStatus === "HR_APPROVED" ||
    currentStatus === "PUBLISHED" ||
    currentStatus === "ACKNOWLEDGED"
  ) {
    return currentStatus;
  }

  if (sections.some((s) => s.status === "RETURNED")) {
    return "RETURNED";
  }

  const technical = sections.find((s) => s.sectionCode === "TECHNICAL");
  const interpersonal = sections.find((s) => s.sectionCode === "INTERPERSONAL");
  const isDone = (s?: { status: SectionStatus }) =>
    s?.status === "SUBMITTED" || s?.status === "APPROVED";

  if (isDone(technical) && isDone(interpersonal)) {
    return "TEAM_LEAD_SUBMITTED";
  }

  if (sections.some((s) => s.status !== "NOT_STARTED")) {
    return "IN_PROGRESS";
  }

  return "NOT_STARTED";
}
