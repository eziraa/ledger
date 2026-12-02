import { describe, expect, it } from "vitest";

import { computeEvaluationStatus } from "./status";

const section = (
  sectionCode: "TECHNICAL" | "INTERPERSONAL" | "HR_COMPLIANCE",
  status: string,
) => ({
  sectionCode,
  status: status as never,
});

describe("computeEvaluationStatus", () => {
  it("stays NOT_STARTED until any section has work", () => {
    const sections = [
      section("TECHNICAL", "NOT_STARTED"),
      section("INTERPERSONAL", "NOT_STARTED"),
      section("HR_COMPLIANCE", "NOT_STARTED"),
    ];
    expect(computeEvaluationStatus(sections, "NOT_STARTED")).toBe(
      "NOT_STARTED",
    );
  });

  it("moves to IN_PROGRESS once a draft exists, even with HR section untouched", () => {
    const sections = [
      section("TECHNICAL", "DRAFT"),
      section("INTERPERSONAL", "NOT_STARTED"),
      section("HR_COMPLIANCE", "NOT_STARTED"),
    ];
    expect(computeEvaluationStatus(sections, "IN_PROGRESS")).toBe(
      "IN_PROGRESS",
    );
  });

  it("only reaches TEAM_LEAD_SUBMITTED once BOTH Team Lead sections are submitted, regardless of HR section", () => {
    const onlyOneSubmitted = [
      section("TECHNICAL", "SUBMITTED"),
      section("INTERPERSONAL", "DRAFT"),
      section("HR_COMPLIANCE", "NOT_STARTED"),
    ];
    expect(computeEvaluationStatus(onlyOneSubmitted, "IN_PROGRESS")).toBe(
      "IN_PROGRESS",
    );

    const bothSubmitted = [
      section("TECHNICAL", "SUBMITTED"),
      section("INTERPERSONAL", "APPROVED"),
      section("HR_COMPLIANCE", "NOT_STARTED"),
    ];
    expect(computeEvaluationStatus(bothSubmitted, "IN_PROGRESS")).toBe(
      "TEAM_LEAD_SUBMITTED",
    );
  });

  it("RETURNED takes priority over every other section state", () => {
    const sections = [
      section("TECHNICAL", "RETURNED"),
      section("INTERPERSONAL", "APPROVED"),
      section("HR_COMPLIANCE", "APPROVED"),
    ];
    expect(computeEvaluationStatus(sections, "HR_REVIEW")).toBe("RETURNED");
  });

  it("never regresses HR_APPROVED/PUBLISHED/ACKNOWLEDGED from a stray section-level recompute", () => {
    const sections = [
      section("TECHNICAL", "DRAFT"),
      section("INTERPERSONAL", "APPROVED"),
      section("HR_COMPLIANCE", "APPROVED"),
    ];
    expect(computeEvaluationStatus(sections, "PUBLISHED")).toBe("PUBLISHED");
    expect(computeEvaluationStatus(sections, "ACKNOWLEDGED")).toBe(
      "ACKNOWLEDGED",
    );
    expect(computeEvaluationStatus(sections, "HR_APPROVED")).toBe(
      "HR_APPROVED",
    );
  });
});
