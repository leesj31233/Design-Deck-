import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  agentRules: false,
  // PGlite ships WASM and postgres-js uses Node sockets: load them at runtime instead of bundling.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  // The deployed site is EngFlow: the root opens the app; the Design Deck showcase lives at /deck.
  async redirects() {
    return [{ source: "/", destination: "/engflow", permanent: false }];
  },
  outputFileTracingIncludes: {
    "/api/engflow/**": ["./db/migrations/**"],
  },
};

export default nextConfig;
