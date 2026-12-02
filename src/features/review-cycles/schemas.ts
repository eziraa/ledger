import { z } from "zod";

export const reviewCycleCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    periodStart: z.coerce.date(),
    periodEnd: z.coerce.date(),
    opensAt: z.coerce.date(),
    dueAt: z.coerce.date(),
    closesAt: z.coerce.date(),
    criteriaSetId: z.string().min(1),
    scoringConfigId: z.string().min(1),
  })
  .refine((data) => data.periodEnd >= data.periodStart, {
    message: "Period end must be on or after period start.",
    path: ["periodEnd"],
  })
  .refine((data) => data.dueAt >= data.opensAt, {
    message: "Due date must be on or after the open date.",
    path: ["dueAt"],
  })
  .refine((data) => data.closesAt >= data.dueAt, {
    message: "Close date must be on or after the due date.",
    path: ["closesAt"],
  });

export const reopenCycleSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Provide a reason of at least 10 characters."),
});
