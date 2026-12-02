import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function AuditPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("audit.read")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Audit Log"
      phase="Phase 7"
      description="Searchable record of sensitive reads and all create/update/submit/return/approve/publish/reopen actions."
    />
  );
}
