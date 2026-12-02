import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { ReviewCyclesList } from "@/features/review-cycles/components/review-cycles-list";

export default async function ReviewCyclesPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("cycle.manage")) return <ForbiddenState />;

  return <ReviewCyclesList />;
}
