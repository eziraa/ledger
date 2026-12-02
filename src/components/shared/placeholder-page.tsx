import { EmptyState } from "@/components/shared/data-states";

export function PlaceholderPage({
  title,
  phase,
  description,
}: {
  title: string;
  phase: string;
  description: string;
}) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <EmptyState title={`Coming in ${phase}`} description={description} />
    </div>
  );
}
