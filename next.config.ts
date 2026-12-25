import type { NextConfig } from "next";

const AGENT_DISCOVERY_LINKS = [
  '</llms.txt>; rel="alternate"; type="text/plain"; title="UI Polish for language models"',
  '</llms-full.txt>; rel="alternate"; type="text/plain"; title="UI Polish full reference"',
  '</skill.md>; rel="alternate"; type="text/markdown"; title="UI Polish agent skill"',
  '</openapi.json>; rel="service-desc"; type="application/openapi+json"',
  '</.well-known/mcp.json>; rel="describedby"; type="application/json"',
  '</.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"',
].join(", ");

const nextConfig: NextConfig = {
  // Pages answer HTML or Markdown depending on Accept (src/proxy.ts), so
  // caches must key on it, and primary pages advertise machine-readable
  // entrypoints via RFC 8288 / RFC 8631 HTTP Link headers.
  async headers() {
    return [
      { source: "/((?!_next/|api/|mcp).*)", headers: [{ key: "Vary", value: "Accept" }] },
      { source: "/", headers: [{ key: "Link", value: AGENT_DISCOVERY_LINKS }] },
      { source: "/docs/polish", headers: [{ key: "Link", value: AGENT_DISCOVERY_LINKS }] },
    ];
  },
};

export default nextConfig;
