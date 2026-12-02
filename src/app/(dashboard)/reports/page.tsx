import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function ReportsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("report.read.all")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Reports"
      phase="Phase 6"
      description="Printable ledger reports and authorized exports."
    />
  );
}
