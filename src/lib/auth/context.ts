import "server-only";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { permissionsForRoles, type Permission } from "@/lib/permissions";
import type { UserRole } from "@/generated/prisma/client";

export type AuthContext = {
  userId: string;
  email: string;
  displayName: string;
  roles: UserRole[];
  employeeId: string | null;
  permissions: Set<Permission>;
};

/**
 * Resolves who is acting, from the server's own trusted state only.
 *
 * The JWT session only tells us *which* user id signed in — it is never used
 * to decide what that user is allowed to do. Every call re-reads the User row
 * so that a disabled account or a changed role set takes effect on the very
 * next request, not whenever the token happens to expire (docs/09: "Revoke
 * access promptly for disabled users and changed assignments").
 *
 * Returns null when there is no authenticated, active user — callers must
 * treat that as 401/403, never fall back to a default role.
 */
export async function getAuthContext(): Promise<AuthContext | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    displayName: user.displayName,
    roles: user.roles,
    employeeId: user.employeeId,
    permissions: permissionsForRoles(user.roles),
  };
}

export function requirePermission(
  ctx: AuthContext,
  permission: Permission,
): boolean {
  return ctx.permissions.has(permission);
}
