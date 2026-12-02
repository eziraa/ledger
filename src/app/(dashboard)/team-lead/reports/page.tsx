import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function TeamLeadReportsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("report.read.team")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Reports"
      phase="Phase 6"
      description="Team-scoped ledger reports."
    />
  );
}
