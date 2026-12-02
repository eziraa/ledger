import { Badge } from "@/components/ui/badge";
import type {
  EvaluationStatus,
  SectionStatus,
  CycleStatus,
} from "@/generated/prisma/client";

/**
 * Status labels pair text with distinct badge styling — never color alone
 * (docs/06: "Use labels and text in addition to status colors").
 */
const EVALUATION_STATUS_LABEL: Record<EvaluationStatus, string> = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  TEAM_LEAD_SUBMITTED: "Submitted to HR",
  HR_REVIEW: "HR review",
  RETURNED: "Returned for correction",
  HR_APPROVED: "Approved",
  PUBLISHED: "Published",
  ACKNOWLEDGED: "Acknowledged",
};

const EVALUATION_STATUS_VARIANT: Record<
  EvaluationStatus,
  "outline" | "secondary" | "default" | "destructive"
> = {
  NOT_STARTED: "outline",
  IN_PROGRESS: "secondary",
  TEAM_LEAD_SUBMITTED: "secondary",
  HR_REVIEW: "secondary",
  RETURNED: "destructive",
  HR_APPROVED: "default",
  PUBLISHED: "default",
  ACKNOWLEDGED: "default",
};

export function EvaluationStatusBadge({
  status,
}: {
  status: EvaluationStatus;
}) {
  return (
    <Badge variant={EVALUATION_STATUS_VARIANT[status]}>
      {EVALUATION_STATUS_LABEL[status]}
    </Badge>
  );
}

const SECTION_STATUS_LABEL: Record<SectionStatus, string> = {
  NOT_STARTED: "Not started",
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  RETURNED: "Returned",
  APPROVED: "Approved",
};

const SECTION_STATUS_VARIANT: Record<
  SectionStatus,
  "outline" | "secondary" | "default" | "destructive"
> = {
  NOT_STARTED: "outline",
  DRAFT: "secondary",
  SUBMITTED: "secondary",
  RETURNED: "destructive",
  APPROVED: "default",
};

export function SectionStatusBadge({ status }: { status: SectionStatus }) {
  return (
    <Badge variant={SECTION_STATUS_VARIANT[status]}>
      {SECTION_STATUS_LABEL[status]}
    </Badge>
  );
}

const CYCLE_STATUS_LABEL: Record<CycleStatus, string> = {
  DRAFT: "Draft",
  OPEN: "Open",
  IN_PROGRESS: "In progress",
  CLOSING: "Closing",
  CLOSED: "Closed",
  ARCHIVED: "Archived",
};

export function CycleStatusBadge({ status }: { status: CycleStatus }) {
  return (
    <Badge
      variant={
        status === "OPEN" || status === "IN_PROGRESS" ? "default" : "outline"
      }
    >
      {CYCLE_STATUS_LABEL[status]}
    </Badge>
  );
}
