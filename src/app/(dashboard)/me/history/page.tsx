import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function MyHistoryPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("report.read.own")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Review History"
      phase="Phase 6"
      description="Timeline of your prior published reviews."
    />
  );
}
