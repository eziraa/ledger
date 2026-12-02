import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { EmployeeDirectory } from "@/features/organization/components/employee-directory";

export default async function EmployeesPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("employee.read.all")) return <ForbiddenState />;

  return (
    <EmployeeDirectory canManage={ctx.permissions.has("employee.manage")} />
  );
}
