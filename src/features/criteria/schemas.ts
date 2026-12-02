import { z } from "zod";

export const criteriaSetCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  cloneFromId: z.string().min(1).optional(),
});

export const criterionCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only."),
  sectionCode: z.enum(["TECHNICAL", "INTERPERSONAL", "HR_COMPLIANCE"]),
  ownerRole: z.enum(["TEAM_LEAD", "HR"]),
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(2000),
  maxPoints: z.coerce.number().positive().max(100),
  required: z.boolean().default(true),
  commentRequired: z.boolean().default(false),
  evidenceRequired: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0),
});

export const criterionUpdateSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().min(1).max(2000).optional(),
  maxPoints: z.coerce.number().positive().max(100).optional(),
  required: z.boolean().optional(),
  commentRequired: z.boolean().optional(),
  evidenceRequired: z.boolean().optional(),
  active: z.boolean().optional(),
  displayOrder: z.coerce.number().int().min(0).optional(),
});

export const scoringConfigCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  roundingPrecision: z.coerce.number().int().min(0).max(4).default(1),
  allowPublishWithMissingCriteria: z.boolean().default(false),
});
