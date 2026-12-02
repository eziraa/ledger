import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function MyProfilePage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.own.published"))
    return <ForbiddenState />;

  return (
    <PlaceholderPage
      title="My Profile"
      phase="Phase 2"
      description="Your employment information and current team/Team Lead assignment."
    />
  );
}
