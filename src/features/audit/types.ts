export type AuditEventItem = {
  id: string;
  actorId: string | null;
  actor: { displayName: string; email: string } | null;
  action: string;
  entityType: string;
  entityId: string;
  reason: string | null;
  before: unknown;
  after: unknown;
  metadata: unknown;
  timestamp: string;
};
