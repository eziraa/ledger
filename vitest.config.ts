import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // Next.js provides "server-only" via its own bundler alias; it isn't a
    // real node_modules package, so tests need their own no-op stand-in to
    // import server-side pure-logic modules that guard themselves with it.
    alias: {
      "server-only": new URL("./src/test/server-only-stub.ts", import.meta.url)
        .pathname,
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
