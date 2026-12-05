import { NextResponse, type NextRequest } from "next/server";
import { prefersMarkdown } from "@/lib/accept";
import { isRemovedRootRedirect, legacyRedirectTarget } from "@/lib/retired";
import { count, slug } from "@/lib/stats";

// Markdown for agents, on the same URLs people read. A page request that
// prefers text/markdown, or a path ending in .md, is served by the Markdown
// twin at /md/<path>; everything else renders as usual. Pages answer with
// Vary: Accept either way, so a cache never hands HTML to an agent that
// asked for Markdown, or the reverse.

/** A page path: not an asset, an API, the MCP server, an icon/OG route or a file like llms.txt. */
const isPage = (path: string) =>
  !/^\/(_next|api|mcp|md|opengraph-image|twitter-image|apple-icon)(\/|$)/.test(path) &&
  !/\.[a-z0-9]+$/i.test(path.replace(/\.md$/i, ""));

/** The site's pages, for per-page counts; anything else counts as other. */
const KNOWN_PAGE = /^\/(docs(\/[a-z0-9-]+)?)?$/;
const CRAWLER = /bot|crawl|spider|slurp|preview|fetch|curl|wget|python|httpclient|headless|lighthouse/i;

/** Anonymous counts for a page request: a view (or a crawl, or an agent
 *  reading Markdown), which page, and which site linked to it. */
function countView(request: NextRequest, markdown: boolean) {
  const h = request.headers;
  if (request.method !== "GET" || h.get("next-router-prefetch") || h.get("purpose") === "prefetch") return;
  if (markdown) return count("view.markdown");
  if (CRAWLER.test(h.get("user-agent") ?? "")) return count("view.crawler");
  const path = request.nextUrl.pathname.replace(/\/+$/, "") || "/";
  const fields = ["view.page", `view.path.${KNOWN_PAGE.test(path) ? slug(path === "/" ? "home" : path.slice(1)) : "other"}`];
  // Only the linking site's domain, and only on a full page load from
  // elsewhere (a client-side navigation's referrer is this site).
  try {
    const from = new URL(h.get("referer") ?? "").hostname.replace(/^www\./, "");
    if (from && from !== request.nextUrl.hostname.replace(/^www\./, "")) fields.push(`ref.${slug(from)}`);
  } catch {
    // No referrer, or not a URL.
  }
  count(...fields);
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if ((request.method !== "GET" && request.method !== "HEAD") || !isPage(pathname)) return NextResponse.next();

  // Strip retired query parameters on old links and resolve any redirect in one hop.
  if (searchParams.has("purchased")) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("purchased");
    const target = legacyRedirectTarget(pathname);
    if (target) {
      const [destPath, hash] = target.split("#");
      url.pathname = destPath;
      url.hash = hash ?? "";
    }
    return NextResponse.redirect(url, 308);
  }

  // Removed legacy routes (including .md variants) always 308 directly to / in one hop.
  if (isRemovedRootRedirect(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url, 308);
  }

  const suffixed = /\.md$/i.test(pathname);
  const markdown = suffixed || prefersMarkdown(request.headers.get("accept"));
  countView(request, markdown);
  if (markdown) {
    const page = suffixed ? pathname.replace(/\.md$/i, "").replace(/\/index$/, "") || "/" : pathname;
    const url = request.nextUrl.clone();
    url.pathname = page === "/" ? "/md" : `/md${page}`;
    const response = NextResponse.rewrite(url);
    response.headers.set("vary", "Accept");
    return response;
  }

  const response = NextResponse.next();
  response.headers.append("vary", "Accept");
  return response;
}

export const config = {
  // Only what the function above acts on: page paths and their .md twins. Build assets, the API, the MCP
  // server, the registry (/r) and any file with an extension never run it, since each run is a billed
  // function call. Nor do the router's prefetches.
  matcher: [
    {
      source: "/((?!_next/|api/|api$|mcp|md/|md$|r/|opengraph-image|twitter-image|apple-icon|.*\\.[A-Za-z0-9]+$).*)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
    {
      source: "/((?!_next/|api/|mcp|md/|r/).*\\.md)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
};
