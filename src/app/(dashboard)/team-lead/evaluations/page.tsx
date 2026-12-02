import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function TeamLeadEvaluationsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.write.team")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Monthly Evaluations"
      phase="Phase 4"
      description="Enter Technical Experience and Interpersonal & Professional Alignment ratings for your team."
    />
  );
}
