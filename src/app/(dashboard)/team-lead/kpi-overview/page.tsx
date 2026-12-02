import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function TeamKpiOverviewPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("report.read.team")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Team KPI Overview"
      phase="Phase 6"
      description="Published KPI outcomes and historical trends for your team, subject to approved visibility rules."
    />
  );
}
