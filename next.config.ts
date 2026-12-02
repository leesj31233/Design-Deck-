import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  agentRules: false,
  // PGlite ships WASM and postgres-js uses Node sockets: load them at runtime instead of bundling.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  // On the EngFlow domain the root opens the app directly (the Design Deck showcase stays on other domains).
  async redirects() {
    return [{ source: "/", has: [{ type: "host", value: "engflow.vercel.app" }], destination: "/engflow", permanent: false }];
  },
  outputFileTracingIncludes: {
    "/api/engflow/**": ["./db/migrations/**"],
  },
};

export default nextConfig;
