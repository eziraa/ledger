import "server-only";

import { redirect } from "next/navigation";

import { getAuthContext, type AuthContext } from "@/lib/auth/context";

/**
 * Server-page guard: redirects to /login if unauthenticated. Does NOT check
 * permissions — pages call `ctx.permissions.has(...)` themselves and render
 * `ForbiddenState` for an authenticated-but-unauthorized viewer, so a
 * forbidden page still reads as "you can't do this" rather than "log in".
 */
export async function requireAuthContext(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect("/login");
  }
  return ctx;
}
