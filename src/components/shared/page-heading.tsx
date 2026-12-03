import { cn } from "@/lib/utils";

/**
 * Standard page-title heading: a leading lucide icon plus the page name.
 * `icon` takes an already-sized/colored element (callers pass e.g.
 * `<Building2 className="text-muted-foreground size-6 shrink-0" />`) rather
 * than a bare component reference, so this also works when the icon is
 * chosen by a Server Component and handed down as a prop to a "use client"
 * list component (a rendered element crosses that boundary fine; an
 * unresolved component type does not).
 */
export function PageHeading({
  icon,
  children,
  className,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={cn(
        "flex items-center gap-2 text-2xl font-semibold tracking-tight",
        className,
      )}
    >
      {icon}
      {children}
    </h1>
  );
}
