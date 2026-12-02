import { z } from "zod";

export const auditEventQuerySchema = z.object({
  actorEmail: z.string().trim().optional(),
  entityType: z.string().trim().optional(),
  action: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export type AuditEventQuery = z.infer<typeof auditEventQuerySchema>;
