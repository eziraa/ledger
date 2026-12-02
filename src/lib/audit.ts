import "server-only";

import { prisma } from "@/lib/db";

/**
 * Records a sensitive mutation. Audit events are append-only to ordinary
 * application code — there is no update/delete path exposed anywhere for
 * this model (docs/09: "Audit data must be append-only to ordinary
 * application users").
 */
export async function recordAuditEvent(params: {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  reason?: string;
  before?: unknown;
  after?: unknown;
  metadata?: unknown;
}) {
  await prisma.auditEvent.create({
    data: {
      actorId: params.actorId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      reason: params.reason,
      before:
        params.before === undefined ? undefined : (params.before as object),
      after: params.after === undefined ? undefined : (params.after as object),
      metadata:
        params.metadata === undefined ? undefined : (params.metadata as object),
    },
  });
}
