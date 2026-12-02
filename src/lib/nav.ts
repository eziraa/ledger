import type { Permission } from "@/lib/permissions";

export type NavItem = {
  href: string;
  label: string;
  /** Permission required to see this item. Server pages re-check this too —
   * hiding a link is UX, not an authorization control. */
  permission: Permission;
};

export const NAV_SECTIONS: { heading: string; items: NavItem[] }[] = [
  {
    heading: "HR & Admin",
    items: [
      { href: "/hr", label: "Overview", permission: "evaluation.read.all" },
      {
        href: "/employees",
        label: "Employees",
        permission: "employee.read.all",
      },
      {
        href: "/organization",
        label: "Departments & Teams",
        permission: "org.manage",
      },
      {
        href: "/review-cycles",
        label: "Review Cycles",
        permission: "cycle.manage",
      },
      {
        href: "/evaluations",
        label: "Evaluations",
        permission: "evaluation.read.all",
      },
      {
        href: "/criteria",
        label: "KPI Criteria",
        permission: "criteria.manage",
      },
      { href: "/reports", label: "Reports", permission: "report.read.all" },
      { href: "/audit", label: "Audit Log", permission: "audit.read" },
      { href: "/settings", label: "Settings", permission: "settings.manage" },
    ],
  },
  {
    heading: "Team Lead",
    items: [
      {
        href: "/team-lead",
        label: "Team Dashboard",
        permission: "evaluation.read.team",
      },
      {
        href: "/team-lead/my-team",
        label: "My Team",
        permission: "employee.read.team",
      },
      {
        href: "/team-lead/evaluations",
        label: "Monthly Evaluations",
        permission: "evaluation.write.team",
      },
      {
        href: "/team-lead/kpi-overview",
        label: "Team KPI Overview",
        permission: "report.read.team",
      },
      {
        href: "/team-lead/reports",
        label: "Reports",
        permission: "report.read.team",
      },
    ],
  },
  {
    heading: "My Performance",
    items: [
      {
        href: "/me",
        label: "My Profile",
        permission: "evaluation.read.own.published",
      },
      {
        href: "/me/performance",
        label: "My Performance",
        permission: "evaluation.read.own.published",
      },
      {
        href: "/me/history",
        label: "Review History",
        permission: "report.read.own",
      },
      {
        href: "/me/acknowledgements",
        label: "Acknowledgements",
        permission: "report.read.own",
      },
    ],
  },
];
