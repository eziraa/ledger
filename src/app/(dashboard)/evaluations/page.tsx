import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { HrEvaluationsList } from "@/features/evaluations/components/hr-evaluations-list";

export default async function EvaluationsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.all")) return <ForbiddenState />;

  return <HrEvaluationsList />;
}
