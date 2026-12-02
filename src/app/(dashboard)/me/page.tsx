import { requireAuthContext } from "@/lib/auth/guard";
import { ForbiddenState } from "@/components/shared/data-states";
import { MyProfile } from "@/features/me/components/my-profile";

export default async function MyProfilePage() {
  const ctx = await requireAuthContext();
  if (!ctx.permissions.has("evaluation.read.own.published"))
    return <ForbiddenState />;

  return <MyProfile />;
}
