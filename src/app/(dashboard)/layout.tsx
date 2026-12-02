import { requireAuthContext } from "@/lib/auth/guard";
import { NAV_SECTIONS } from "@/lib/nav";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireAuthContext();

  const sections = NAV_SECTIONS.map((section) => ({
    heading: section.heading,
    items: section.items.filter((item) => ctx.permissions.has(item.permission)),
  })).filter((section) => section.items.length > 0);

  return (
    <DashboardShell
      sections={sections}
      displayName={ctx.displayName}
      email={ctx.email}
    >
      {children}
    </DashboardShell>
  );
}
