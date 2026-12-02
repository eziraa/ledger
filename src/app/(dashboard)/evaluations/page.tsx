import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function EvaluationsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.all")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Evaluations"
      phase="Phase 5"
      description="Company-wide evaluation oversight: review completeness, return sections, and publish reviews."
    />
  );
}
