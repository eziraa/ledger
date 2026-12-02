import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Cache Components / instant-navigation prerendering targets apps with a
  // meaningful static shell. Every route here sits behind requireAuthContext()
  // (reads the session cookie, then queries Postgres for current role/status),
  // so there is no static shell to prerender and the feature would only force
  // `instant = false` or Suspense boilerplate onto every single page for no
  // benefit. Revisit if a public, non-authenticated area is added later.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
