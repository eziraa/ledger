import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { HrDashboard } from "@/features/evaluations/components/hr-dashboard";

export default async function HrOverviewPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.all")) return <ForbiddenState />;

  return <HrDashboard />;
}
