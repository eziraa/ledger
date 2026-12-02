import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function ReviewCyclesPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("cycle.manage")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Review Cycles"
      phase="Phase 3"
      description="Create monthly review cycles, select the criteria and scoring versions they use, and manage their lifecycle."
    />
  );
}
