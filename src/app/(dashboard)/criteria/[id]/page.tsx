import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { CriteriaSetDetail } from "@/features/criteria/components/criteria-set-detail";

export default async function CriteriaSetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("criteria.manage")) return <ForbiddenState />;

  const { id } = await params;
  return <CriteriaSetDetail id={id} />;
}
