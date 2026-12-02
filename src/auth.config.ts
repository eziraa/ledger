import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe part of the Auth.js config, used directly by middleware.
 *
 * This file must stay free of anything that needs the Node.js runtime
 * (Prisma, bcrypt) — middleware can run on the Edge runtime. It only decides
 * "redirect to /login or not"; it is a UX convenience, not an authorization
 * control. Every route/page still calls `getAuthContext()` server-side and
 * checks permissions there — that is the real enforcement boundary.
 */
export const authConfig = {
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const isPublicPath =
        request.nextUrl.pathname === "/login" ||
        request.nextUrl.pathname === "/set-password" ||
        request.nextUrl.pathname === "/api/set-password" ||
        request.nextUrl.pathname.startsWith("/api/auth");
      if (isPublicPath) {
        return true;
      }
      return isLoggedIn;
    },
  },
} satisfies NextAuthConfig;
