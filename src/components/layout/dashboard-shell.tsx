"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Menu,
  LogOut,
  BookOpenCheck,
  LayoutDashboard,
  Users,
  Building2,
  CalendarClock,
  ClipboardList,
  Target,
  FileBarChart2,
  ScrollText,
  Settings,
  UsersRound,
  ClipboardCheck,
  TrendingUp,
  UserRound,
  Gauge,
  History,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { NotificationBell } from "@/components/layout/notification-bell";

type NavSection = { heading: string; items: { href: string; label: string }[] };

// Keyed by href rather than threaded through `nav.ts` so lucide icon
// components never have to cross the Server -> Client prop boundary — this
// map lives entirely inside the client module that renders the sidebar.
const NAV_ICONS: Record<string, LucideIcon> = {
  "/hr": LayoutDashboard,
  "/employees": Users,
  "/organization": Building2,
  "/review-cycles": CalendarClock,
  "/evaluations": ClipboardList,
  "/criteria": Target,
  "/reports": FileBarChart2,
  "/audit": ScrollText,
  "/settings": Settings,
  "/team-lead": LayoutDashboard,
  "/team-lead/my-team": UsersRound,
  "/team-lead/evaluations": ClipboardCheck,
  "/team-lead/kpi-overview": TrendingUp,
  "/team-lead/reports": FileBarChart2,
  "/me": UserRound,
  "/me/performance": Gauge,
  "/me/history": History,
  "/me/acknowledgements": BadgeCheck,
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function NavLinks({
  sections,
  onNavigate,
}: {
  sections: NavSection[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-6">
      {sections.map((section) => (
        <div key={section.heading} className="flex flex-col gap-1">
          <p className="text-muted-foreground px-2 text-xs font-semibold tracking-wide uppercase">
            {section.heading}
          </p>
          {section.items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = NAV_ICONS[item.href];
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function DashboardShell({
  sections,
  displayName,
  email,
  children,
}: {
  sections: NavSection[];
  displayName: string;
  email: string;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full">
      <aside className="bg-background hidden w-64 shrink-0 border-r p-4 md:flex md:flex-col">
        <Link
          href="/"
          className="mb-6 flex items-center gap-2 px-2 text-lg font-semibold"
        >
          <BookOpenCheck className="size-5 shrink-0" aria-hidden />
          Employee Ledger
        </Link>
        <div className="flex-1 overflow-y-auto">
          <NavLinks sections={sections} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b px-4">
          <div className="flex items-center gap-2 md:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-4">
                <SheetTitle className="flex items-center gap-2">
                  <BookOpenCheck className="size-5 shrink-0" aria-hidden />
                  Employee Ledger
                </SheetTitle>
                <div className="mt-4">
                  <NavLinks
                    sections={sections}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
              </SheetContent>
            </Sheet>
            <span className="flex items-center gap-1.5 font-semibold">
              <BookOpenCheck className="size-4 shrink-0" aria-hidden />
              Employee Ledger
            </span>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-2">
                  <Avatar className="size-7">
                    <AvatarFallback className="text-xs">
                      {initials(displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm sm:inline">
                    {displayName}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="text-muted-foreground px-2 py-1.5 text-xs">
                  {email}
                </div>
                <DropdownMenuItem asChild>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="flex w-full items-center gap-2 text-left"
                  >
                    <LogOut className="size-4" /> Sign out
                  </button>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
