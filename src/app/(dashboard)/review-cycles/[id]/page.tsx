import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { ReviewCycleDetail } from "@/features/review-cycles/components/review-cycle-detail";

export default async function ReviewCycleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("cycle.manage")) return <ForbiddenState />;

  const { id } = await params;
  return <ReviewCycleDetail id={id} />;
}
