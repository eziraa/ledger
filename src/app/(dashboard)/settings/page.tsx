import { Settings } from "lucide-react";

import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function SettingsPage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("settings.manage")) return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="Settings"
      phase="Phase 7"
      description="System-level configuration."
      icon={
        <Settings
          className="text-muted-foreground size-6 shrink-0"
          aria-hidden
        />
      }
    />
  );
}
