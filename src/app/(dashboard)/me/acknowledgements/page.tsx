import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { MyEvaluationsList } from "@/features/me/components/my-evaluations-list";

export default async function MyAcknowledgementsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("report.read.own")) return <ForbiddenState />;

  return <MyEvaluationsList title="Acknowledgements" mode="acknowledgements" />;
}
