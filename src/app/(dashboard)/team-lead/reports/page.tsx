import { FileBarChart2 } from "lucide-react";

import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { ReportsBrowser } from "@/features/evaluations/components/reports-browser";

export default async function TeamLeadReportsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("report.read.team")) return <ForbiddenState />;

  return (
    <ReportsBrowser
      title="Reports"
      icon={
        <FileBarChart2
          className="text-muted-foreground size-6 shrink-0"
          aria-hidden
        />
      }
    />
  );
}
