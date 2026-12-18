import { NextResponse, type NextRequest } from "next/server";
import { prefersMarkdown } from "@/lib/accept";

// Markdown for agents, on the same URLs people read. A page request that
// prefers text/markdown, or a path ending in .md, is served by the Markdown
// twin at /md/<path>; everything else renders as usual. Pages answer with
// Vary: Accept either way, so a cache never hands HTML to an agent that
// asked for Markdown, or the reverse.

/** A page path: not an asset, an API, the MCP server, an icon/OG route or a file like llms.txt. */
const isPage = (path: string) =>
  !/^\/(_next|\.well-known|api|mcp|md|opengraph-image|twitter-image|apple-icon)(\/|$)/.test(path) &&
  !/\.[a-z0-9]+$/i.test(path.replace(/\.md$/i, ""));

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if ((request.method !== "GET" && request.method !== "HEAD") || !isPage(pathname)) return NextResponse.next();

  const suffixed = /\.md$/i.test(pathname);
  const markdown = suffixed || prefersMarkdown(request.headers.get("accept"));
  if (markdown) {
    const page = suffixed ? pathname.replace(/\.md$/i, "").replace(/\/index$/, "") || "/" : pathname;
    const url = request.nextUrl.clone();
    url.pathname = page === "/" ? "/md" : `/md${page}`;
    const response = NextResponse.rewrite(url);
    response.headers.set("vary", "Accept");
    return response;
  }

  // Unknown browser pages redirect directly to / in one hop.
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean !== "/" && clean !== "/docs/polish") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url, 307);
  }

  const response = NextResponse.next();
  response.headers.append("vary", "Accept");
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/|\\.well-known/|api/|api$|mcp|md/|md$|opengraph-image|twitter-image|apple-icon|.*\\.[A-Za-z0-9]+$).*)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
    {
      source: "/((?!_next/|\\.well-known/|api/|mcp|md/).*\\.md)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
};
