import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { ReportsBrowser } from "@/features/evaluations/components/reports-browser";

export default async function ReportsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("report.read.all")) return <ForbiddenState />;

  return <ReportsBrowser title="Reports" />;
}
