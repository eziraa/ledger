import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function MyAcknowledgementsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("report.read.own")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Acknowledgements"
      phase="Phase 6"
      description="Acknowledge receipt of a published review. Acknowledgement means receipt, not agreement."
    />
  );
}
