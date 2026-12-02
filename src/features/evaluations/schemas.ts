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

export const coachingActionCreateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(2000),
  dueDate: z.coerce.date().nullable().optional(),
  visibility: z
    .enum(["INTERNAL_ONLY", "EMPLOYEE_VISIBLE"])
    .default("INTERNAL_ONLY"),
});

export const interventionCreateSchema = z.object({
  concernStatus: z.enum(["NOMINAL_COMPLIANCE", "CONCERN_FLAGGED"]),
  details: z.string().trim().max(2000).nullable().optional(),
  followUpDate: z.coerce.date().nullable().optional(),
  visibility: z
    .enum(["INTERNAL_ONLY", "EMPLOYEE_VISIBLE"])
    .default("INTERNAL_ONLY"),
});
