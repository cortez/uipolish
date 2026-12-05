import type { NextConfig } from "next";
import { RETIRED_DOCS } from "./src/lib/retired";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/opengraph-image": [
      "./src/assets/fonts/overused-grotesk-medium-og.ttf",
      "./src/assets/fonts/dmsans-latin-400-normal.ttf",
    ],
  },
  // Pages answer HTML or Markdown depending on Accept (src/proxy.ts), so
  // caches must key on it.
  async headers() {
    return [{ source: "/((?!_next/|api/|mcp).*)", headers: [{ key: "Vary", value: "Accept" }] }];
  },
  async redirects() {
    // Let src/proxy.ts handle old links carrying a retired query parameter in one hop.
    const withoutOldQuery = [{ type: "query" as const, key: "purchased" }];
    const permanent = (source: string, destination: string) => ({
      source,
      destination,
      permanent: true,
      missing: withoutOldQuery,
    });
    return [
      permanent("/screens", "/"),
      permanent("/screens/:name", "/"),
      permanent("/screens.md", "/"),
      permanent("/example", "/"),
      permanent("/pro", "/"),
      permanent("/pro/:name", "/"),
      permanent("/pro.md", "/"),
      permanent("/pricing", "/"),
      permanent("/contact", "/"),
      permanent("/thanks", "/"),
      permanent("/components", "/"),
      permanent("/components/:name", "/docs/:name"),
      permanent("/docs", "/#connect"),
      permanent("/docs/installation", "/#connect"),
      permanent("/docs/rules", "/docs/polish"),
      permanent("/docs/tailwind", "/#connect"),
      permanent("/docs/shadcn", "/#connect"),
      permanent("/docs/license", "/"),
      permanent("/docs/theme", "/"),
      ...RETIRED_DOCS.map((name) => permanent(`/docs/${name}`, "/")),
    ];
  },
};

export default nextConfig;
