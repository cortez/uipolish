import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages answer HTML or Markdown depending on Accept (src/proxy.ts), so
  // caches must key on it.
  async headers() {
    return [{ source: "/((?!_next/|api/|mcp).*)", headers: [{ key: "Vary", value: "Accept" }] }];
  },
};

export default nextConfig;
