import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function OrganizationPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("org.manage")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Departments & Teams"
      phase="Phase 2"
      description="Manage departments, teams, and effective-dated Team Lead assignments."
    />
  );
}
