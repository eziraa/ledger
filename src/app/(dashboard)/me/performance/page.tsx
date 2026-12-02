import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { MyEvaluationsList } from "@/features/me/components/my-evaluations-list";

export default async function MyPerformancePage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.own.published"))
    return <ForbiddenState />;

  return <MyEvaluationsList title="My Performance" mode="latest" />;
}
