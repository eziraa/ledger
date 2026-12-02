import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { TeamEvaluationsList } from "@/features/evaluations/components/team-evaluations-list";

export default async function TeamLeadDashboardPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.team")) return <ForbiddenState />;

  return <TeamEvaluationsList title="Team Dashboard" />;
}
