import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function CriteriaPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("criteria.manage")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="KPI Criteria"
      phase="Phase 3"
      description="Configure sections, criteria, descriptions, ownership, points, and versioned criteria sets."
    />
  );
}
