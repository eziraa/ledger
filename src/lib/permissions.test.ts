import { describe, expect, it } from "vitest";

import { permissionsForRoles, roleHasPermission } from "./permissions";

describe("permissionsForRoles", () => {
  it("TEAM_LEAD cannot write HR-owned criteria or manage criteria/cycles", () => {
    const perms = permissionsForRoles(["TEAM_LEAD"]);
    expect(perms.has("evaluation.write.team")).toBe(true);
    expect(perms.has("evaluation.write.hr")).toBe(false);
    expect(perms.has("criteria.manage")).toBe(false);
    expect(perms.has("cycle.manage")).toBe(false);
    expect(perms.has("evaluation.revise")).toBe(false);
  });

  it("EMPLOYEE can only read their own published review, never company-wide data", () => {
    const perms = permissionsForRoles(["EMPLOYEE"]);
    expect(perms.has("evaluation.read.own.published")).toBe(true);
    expect(perms.has("evaluation.read.all")).toBe(false);
    expect(perms.has("evaluation.read.team")).toBe(false);
    expect(perms.has("employee.read.all")).toBe(false);
  });

  it("HR_REVIEWER cannot revise a published review (HR_ADMIN-only by design)", () => {
    const perms = permissionsForRoles(["HR_REVIEWER"]);
    expect(perms.has("evaluation.publish")).toBe(true);
    expect(perms.has("evaluation.revise")).toBe(false);
  });

  it("HR_ADMIN can revise; SYSTEM_ADMIN cannot write evaluation content", () => {
    expect(permissionsForRoles(["HR_ADMIN"]).has("evaluation.revise")).toBe(
      true,
    );
    const adminPerms = permissionsForRoles(["SYSTEM_ADMIN"]);
    expect(adminPerms.has("evaluation.write.hr")).toBe(false);
    expect(adminPerms.has("evaluation.read.all")).toBe(true);
  });

  it("combines permissions across multiple roles on one account", () => {
    const perms = permissionsForRoles(["TEAM_LEAD", "EMPLOYEE"]);
    expect(perms.has("evaluation.write.team")).toBe(true);
    expect(perms.has("evaluation.read.own.published")).toBe(true);
  });

  it("an empty role list grants nothing", () => {
    expect(permissionsForRoles([]).size).toBe(0);
  });
});

describe("roleHasPermission", () => {
  it("matches permissionsForRoles for a single role", () => {
    expect(roleHasPermission(["HR_ADMIN"], "evaluation.publish")).toBe(true);
    expect(roleHasPermission(["TEAM_LEAD"], "evaluation.publish")).toBe(false);
  });
});
