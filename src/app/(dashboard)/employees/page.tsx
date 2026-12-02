import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function EmployeesPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("employee.read.all")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Employees"
      phase="Phase 2"
      description="Search, filter, and manage the employee directory, departments, teams, and Team Lead assignments."
    />
  );
}
