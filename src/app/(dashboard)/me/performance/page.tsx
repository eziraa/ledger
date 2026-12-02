import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function MyPerformancePage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.own.published"))
    return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="My Performance"
      phase="Phase 6"
      description="Your own published evaluations only — drafts and internal notes are never shown here."
    />
  );
}
