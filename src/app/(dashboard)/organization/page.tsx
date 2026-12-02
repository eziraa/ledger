import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { OrganizationManager } from "@/features/organization/components/organization-manager";

export default async function OrganizationPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("org.manage")) return <ForbiddenState />;

  return <OrganizationManager />;
}
