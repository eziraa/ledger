import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { TeamEvaluationsList } from "@/features/evaluations/components/team-evaluations-list";

export default async function TeamLeadEvaluationsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.write.team")) return <ForbiddenState />;

  return <TeamEvaluationsList title="Monthly Evaluations" />;
}
