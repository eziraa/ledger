import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function TeamLeadDashboardPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.team")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Team Dashboard"
      phase="Phase 4"
      description="Assigned team members and their current-cycle evaluation progress."
    />
  );
}
