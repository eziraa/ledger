import { UsersRound } from "lucide-react";

import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { EmployeeDirectory } from "@/features/organization/components/employee-directory";

export default async function MyTeamPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("employee.read.team")) return <ForbiddenState />;

  return (
    <EmployeeDirectory
      canManage={false}
      title="My Team"
      icon={
        <UsersRound
          className="text-muted-foreground size-6 shrink-0"
          aria-hidden
        />
      }
    />
  );
}
