import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function HrOverviewPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.all")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="HR Overview"
      phase="Phase 5"
      description="Company-wide completion metrics, missing sections, and overdue evaluations will appear here once review cycles and evaluations exist."
    />
  );
}
