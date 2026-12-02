import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { AuditLog } from "@/features/audit/components/audit-log";

export default async function AuditPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("audit.read")) return <ForbiddenState />;

  return <AuditLog />;
}
