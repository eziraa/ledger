import { z } from "zod";

export const ratingDraftSchema = z.object({
  ratings: z
    .array(
      z.object({
        criterionId: z.string().min(1),
        rating: z.number().int().min(1).max(5).nullable(),
        comment: z.string().max(4000).nullable().optional(),
        evidenceUrl: z.string().trim().url().max(500).nullable().optional(),
      }),
    )
    .min(1),
});

export const returnSectionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Provide a reason of at least 10 characters."),
});
