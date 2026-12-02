import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { canViewEmployee } from "@/features/organization/scope";
import { EmployeeDetail } from "@/features/organization/components/employee-detail";

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireAuthContext();
  const { id } = await params;

  if (!(await canViewEmployee(ctx, id))) return <ForbiddenState />;

  return (
    <EmployeeDetail
      employeeId={id}
      canManage={ctx.permissions.has("employee.manage")}
    />
  );
}
