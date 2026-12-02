import type { UserRole } from "@/generated/prisma/client";

/**
 * Permission catalogue — see docs/03-roles-permissions-and-access-control.md.
 *
 * This is a static role -> permission map, not a database table. Business
 * policy hasn't approved a dynamic permission-editing UI, so permissions are
 * a code-level constant for now (cheap to change, impossible to accidentally
 * grant via a form bug). If the company later wants admin-editable
 * permissions, reintroduce a Role/Permission table and migrate this map into
 * seed data.
 *
 * Two of these line up with explicit discovery-phase decisions:
 * - `evaluation.read.all` / `report.read.all`: System Admins were approved to
 *   have full HR-content visibility (not the least-privilege default the
 *   docs suggested).
 * - `evaluation.revise` (post-publication correction): docs/13 Q19-20 ("who
 *   can reopen a finalized review, and what's the correction process?") are
 *   unresolved. Conservative default: only HR_ADMIN, not HR_REVIEWER, until
 *   that policy is confirmed.
 */
export const PERMISSIONS = [
  "employee.read.all",
  "employee.read.team",
  "employee.manage",
  "org.manage",
  "cycle.manage",
  "criteria.manage",
  "evaluation.read.all",
  "evaluation.read.team",
  "evaluation.read.own.published",
  "evaluation.write.team",
  "evaluation.write.hr",
  "evaluation.submit.team",
  "evaluation.return",
  "evaluation.finalize",
  "evaluation.publish",
  "evaluation.revise",
  "report.read.all",
  "report.read.team",
  "report.read.own",
  "audit.read",
  "settings.manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SYSTEM_ADMIN: [
    "employee.read.all",
    "employee.manage",
    "org.manage",
    "cycle.manage",
    "criteria.manage",
    "evaluation.read.all",
    "report.read.all",
    "audit.read",
    "settings.manage",
  ],
  HR_ADMIN: [
    "employee.read.all",
    "employee.manage",
    "org.manage",
    "cycle.manage",
    "criteria.manage",
    "evaluation.read.all",
    "evaluation.write.hr",
    "evaluation.return",
    "evaluation.finalize",
    "evaluation.publish",
    "evaluation.revise",
    "report.read.all",
    "audit.read",
  ],
  HR_REVIEWER: [
    "employee.read.all",
    "cycle.manage",
    "evaluation.read.all",
    "evaluation.write.hr",
    "evaluation.return",
    "evaluation.finalize",
    "evaluation.publish",
    "report.read.all",
  ],
  TEAM_LEAD: [
    "employee.read.team",
    "evaluation.read.team",
    "evaluation.write.team",
    "evaluation.submit.team",
    "report.read.team",
  ],
  EMPLOYEE: ["evaluation.read.own.published", "report.read.own"],
};

export function permissionsForRoles(roles: UserRole[]): Set<Permission> {
  const result = new Set<Permission>();
  for (const role of roles) {
    for (const permission of ROLE_PERMISSIONS[role] ?? []) {
      result.add(permission);
    }
  }
  return result;
}

export function roleHasPermission(
  roles: UserRole[],
  permission: Permission,
): boolean {
  return permissionsForRoles(roles).has(permission);
}
