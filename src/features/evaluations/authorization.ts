import "server-only";

import type { AuthContext } from "@/lib/auth/context";

export type AssignmentSnapshot = {
  departmentId: string;
  departmentName: string;
  teamId: string;
  teamName: string;
  teamLeadEmployeeId: string | null;
  teamLeadName: string | null;
  jobTitle: string;
  seniorityLevel: string;
};

/**
 * Whether the acting user may read/write a specific evaluation as its Team
 * Lead. Deliberately checks the evaluation's OWN `assignmentSnapshot` — the
 * team/lead captured when the evaluation was generated — not the employee's
 * live, possibly-since-changed assignment. This is what keeps a Team Lead's
 * access to a past review tied to who they led *at that time* (docs/03:
 * "A Team Lead who changes teams must not automatically gain access to all
 * historical records of the new team or retain access to all records of the
 * old team without policy approval").
 */
export function isTeamLeadOfEvaluation(
  ctx: AuthContext,
  assignmentSnapshot: unknown,
): boolean {
  if (!ctx.employeeId) return false;
  const snapshot = assignmentSnapshot as AssignmentSnapshot | null;
  return !!snapshot && snapshot.teamLeadEmployeeId === ctx.employeeId;
}

export function canReadEvaluation(
  ctx: AuthContext,
  evaluation: {
    employeeId: string;
    status: string;
    assignmentSnapshot: unknown;
  },
): boolean {
  if (ctx.permissions.has("evaluation.read.all")) return true;
  if (
    ctx.permissions.has("evaluation.read.team") &&
    isTeamLeadOfEvaluation(ctx, evaluation.assignmentSnapshot)
  ) {
    return true;
  }
  if (
    ctx.permissions.has("evaluation.read.own.published") &&
    ctx.employeeId === evaluation.employeeId &&
    evaluation.status === "PUBLISHED"
  ) {
    return true;
  }
  return false;
}
