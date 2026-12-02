import { describe, expect, it } from "vitest";

import {
  calculateCriterionPoints,
  calculateOverallScore,
  isValidRating,
  roundTo,
  type CriterionScoreInput,
} from "./scoring-engine";

const config = { roundingPrecision: 1, allowPublishWithMissingCriteria: false };

describe("isValidRating", () => {
  it("accepts integers 1-5", () => {
    expect(isValidRating(1)).toBe(true);
    expect(isValidRating(5)).toBe(true);
  });

  it("rejects out-of-range and non-integer ratings", () => {
    expect(isValidRating(0)).toBe(false);
    expect(isValidRating(6)).toBe(false);
    expect(isValidRating(3.5)).toBe(false);
  });
});

describe("calculateCriterionPoints", () => {
  it("returns null for an unrated criterion (never defaults to 0)", () => {
    expect(calculateCriterionPoints(null, 4, config)).toBeNull();
  });

  it("computes boundary rating 1 (minimum)", () => {
    // 1/5 * 4 = 0.8
    expect(calculateCriterionPoints(1, 4, config)).toBe(0.8);
  });

  it("computes boundary rating 5 (maximum) as full max points", () => {
    expect(calculateCriterionPoints(5, 4, config)).toBe(4);
  });

  it("rejects an out-of-scale rating", () => {
    expect(() => calculateCriterionPoints(6, 4, config)).toThrow(RangeError);
  });

  it("rounds deterministically to the configured precision", () => {
    // 4/5 * 4 = 3.2 exactly, 3/5 * 3 = 1.8 exactly — matches the PDF rows.
    expect(calculateCriterionPoints(4, 4, config)).toBe(3.2);
    expect(calculateCriterionPoints(3, 3, config)).toBe(1.8);
  });
});

describe("calculateOverallScore", () => {
  it("withholds the overall score when a required criterion is missing", () => {
    const criteria: CriterionScoreInput[] = [
      {
        criterionId: "a",
        maxPoints: 4,
        required: true,
        active: true,
        rating: 4,
      },
      {
        criterionId: "b",
        maxPoints: 4,
        required: true,
        active: true,
        rating: null,
      },
    ];
    const result = calculateOverallScore(criteria, config);
    expect(result.complete).toBe(false);
    if (!result.complete) {
      expect(result.missingCriterionIds).toEqual(["b"]);
    }
  });

  it("ignores inactive criteria entirely", () => {
    const criteria: CriterionScoreInput[] = [
      {
        criterionId: "a",
        maxPoints: 4,
        required: true,
        active: true,
        rating: 5,
      },
      {
        criterionId: "retired",
        maxPoints: 10,
        required: true,
        active: false,
        rating: null,
      },
    ];
    const result = calculateOverallScore(criteria, config);
    expect(result.complete).toBe(true);
    if (result.complete) {
      expect(result.overallMaxPoints).toBe(4);
      expect(result.overallPoints).toBe(4);
    }
  });

  it("reproduces the supplied Oct.pdf's 85.4 / 100 cumulative rating exactly", () => {
    // Technical section: ratings/max-points transcribed from Oct.pdf.
    const technical: CriterionScoreInput[] = [
      [4, 4],
      [4, 4],
      [4, 4],
      [5, 4],
      [5, 4], // Sprint Commitment .. Blocker Management
      [5, 4],
      [4, 4],
      [4, 4],
      [4, 4],
      [4, 4], // PR Quality .. Maintainability
      [4, 2],
      [4, 2],
      [4, 2],
      [4, 2],
      [4, 2], // Architecture .. Learning & Innovation
    ].map(([rating, maxPoints], i) => ({
      criterionId: `tech-${i}`,
      maxPoints,
      required: true,
      active: true,
      rating,
    }));

    const interpersonal: CriterionScoreInput[] = [
      [5, 3],
      [5, 3],
      [3, 3],
      [4, 3],
      [4, 3],
      [4, 3], // Team Comms .. Accountability
      [4, 2],
      [4, 2],
      [4, 2],
      [4, 2], // Initiative .. Process Improvement
      [4, 1],
      [4, 1],
      [4, 1],
      [4, 1], // Knowledge Sharing .. Team Participation
    ].map(([rating, maxPoints], i) => ({
      criterionId: `interp-${i}`,
      maxPoints,
      required: true,
      active: true,
      rating,
    }));

    const hr: CriterionScoreInput[] = [
      [5, 5], // Attendance & Punctuality
      [4, 4], // Compliance with Company Policies
      [5, 3], // Accountability & Responsibility
      [5, 4], // Following HR/Administrative Procedures
      [4, 4], // Employee Engagement & Participation
    ].map(([rating, maxPoints], i) => ({
      criterionId: `hr-${i}`,
      maxPoints,
      required: true,
      active: true,
      rating,
    }));

    const result = calculateOverallScore(
      [...technical, ...interpersonal, ...hr],
      config,
    );
    expect(result.complete).toBe(true);
    if (result.complete) {
      expect(result.overallMaxPoints).toBe(100);
      expect(result.overallPoints).toBe(85.4);
      expect(result.overallPercentage).toBe(85.4);
    }
  });
});

describe("roundTo", () => {
  it("rounds half-up at the configured precision", () => {
    expect(roundTo(1.25, 1)).toBe(1.3);
    expect(roundTo(1.24, 1)).toBe(1.2);
  });
});
