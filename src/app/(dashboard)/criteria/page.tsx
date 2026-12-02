import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { CriteriaSetsList } from "@/features/criteria/components/criteria-sets-list";

export default async function CriteriaPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("criteria.manage")) return <ForbiddenState />;

  return <CriteriaSetsList />;
}
