/**
 * Scoring engine — docs/05-kpi-framework-and-scoring.md.
 *
 * The formula below was reverse-engineered from the supplied Oct.pdf: every
 * criterion carries a fixed `maxPoints` value, and those values sum to 100
 * across the full 34-criterion catalogue (50 Technical + 30 Interpersonal +
 * 20 HR). `criterion_points = (rating / 5) * maxPoints`, and the overall
 * score is simply the sum of criterion points — the PDF's 85.4/100 is
 * reproduced exactly by this formula against its own rating inputs.
 *
 * It is wired up and unit-tested now because the schema and evaluation
 * workflow need a concrete scoring function to exist, but every `ScoringConfig`
 * row defaults to `isProvisional: true` (see prisma/schema.prisma) and the UI
 * must keep labelling the result as unofficial until HR formally signs off —
 * see docs/13-open-business-decisions.md Q1-7. Do not remove that label as
 * part of unrelated work.
 */

export const RATING_MIN = 1;
export const RATING_MAX = 5;

export type ScoringConfigInput = {
  roundingPrecision: number;
  allowPublishWithMissingCriteria: boolean;
};

export type CriterionScoreInput = {
  criterionId: string;
  maxPoints: number;
  required: boolean;
  active: boolean;
  rating: number | null;
};

export type CriterionScoreResult = {
  criterionId: string;
  calculatedPoints: number | null;
};

export type OverallScoreResult =
  | {
      complete: true;
      overallPoints: number;
      overallMaxPoints: number;
      overallPercentage: number;
      criteria: CriterionScoreResult[];
    }
  | {
      complete: false;
      missingCriterionIds: string[];
      criteria: CriterionScoreResult[];
    };

export function roundTo(value: number, precision: number): number {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export function isValidRating(rating: number): boolean {
  return (
    Number.isInteger(rating) && rating >= RATING_MIN && rating <= RATING_MAX
  );
}

export function calculateCriterionPoints(
  rating: number | null,
  maxPoints: number,
  config: ScoringConfigInput,
): number | null {
  if (rating === null) {
    return null;
  }
  if (!isValidRating(rating)) {
    throw new RangeError(`Rating ${rating} is outside the valid 1-5 scale.`);
  }
  const raw = (rating / RATING_MAX) * maxPoints;
  return roundTo(raw, config.roundingPrecision);
}

/**
 * Computes the overall score for one evaluation's full set of active
 * criteria. Returns `complete: false` (no score) whenever a required,
 * active criterion has no rating yet — never defaults a missing rating to
 * zero, and never partially sums a review that isn't finished, per
 * docs/05 section 5.
 */
export function calculateOverallScore(
  criteria: CriterionScoreInput[],
  config: ScoringConfigInput,
): OverallScoreResult {
  const active = criteria.filter((c) => c.active);

  const results = active.map((c) => ({
    criterionId: c.criterionId,
    calculatedPoints: calculateCriterionPoints(c.rating, c.maxPoints, config),
  }));

  const missingCriterionIds = active
    .filter((c) => c.required && c.rating === null)
    .map((c) => c.criterionId);

  if (
    missingCriterionIds.length > 0 &&
    !config.allowPublishWithMissingCriteria
  ) {
    return { complete: false, missingCriterionIds, criteria: results };
  }

  const overallMaxPoints = active.reduce((sum, c) => sum + c.maxPoints, 0);
  const overallPoints = roundTo(
    results.reduce((sum, r) => sum + (r.calculatedPoints ?? 0), 0),
    config.roundingPrecision,
  );
  const overallPercentage =
    overallMaxPoints > 0
      ? roundTo((overallPoints / overallMaxPoints) * 100, 1)
      : 0;

  return {
    complete: true,
    overallPoints,
    overallMaxPoints,
    overallPercentage,
    criteria: results,
  };
}
