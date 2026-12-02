import { redirect } from "next/navigation";

import { requireAuthContext } from "@/lib/auth/guard";
import { NAV_SECTIONS } from "@/lib/nav";

export default async function RootPage() {
  const ctx = await requireAuthContext();

  const firstAvailable = NAV_SECTIONS.flatMap((section) => section.items).find(
    (item) => ctx.permissions.has(item.permission),
  );

  redirect(firstAvailable?.href ?? "/login");
}
