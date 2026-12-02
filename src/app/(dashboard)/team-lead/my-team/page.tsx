import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function MyTeamPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("employee.read.team")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="My Team"
      phase="Phase 2"
      description="Employees currently assigned to your team(s), derived from effective-dated assignments — never from a client-supplied team id."
    />
  );
}
