import { Construction } from "lucide-react";

import { EmptyState } from "@/components/shared/data-states";
import { PageHeading } from "@/components/shared/page-heading";

export function PlaceholderPage({
  title,
  phase,
  description,
  icon = (
    <Construction
      className="text-muted-foreground size-6 shrink-0"
      aria-hidden
    />
  ),
}: {
  title: string;
  phase: string;
  description: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <PageHeading icon={icon}>{title}</PageHeading>
      <EmptyState title={`Coming in ${phase}`} description={description} />
    </div>
  );
}
