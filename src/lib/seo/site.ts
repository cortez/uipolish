import type { Metadata } from "next";
import pkg from "../../../package.json";

// Site facts every crawler-facing surface reads, so canonicals, sitemap,
// robots, llms.txt and JSON-LD can't drift apart.

/** Absolute origin, no trailing slash. Previews and dev name production too. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://uipolish.com").replace(/\/+$/, "");
}

export const abs = (p: string) => `${siteUrl()}${p.startsWith("/") ? p : `/${p}`}`;

export const SITE_NAME = "UI Polish";
export const SITE_VERSION = pkg.version;
export const GITHUB_URL = "https://github.com/cortez/uipolish";
export const GLAMA_URL = "https://glama.ai/mcp/connectors/com.uipolish/mcp";
export const SITE_TITLE = "UI Polish · Polish any frontend from your coding agent";
/** The one sentence that says what UI Polish is (kept <= 155 chars so SERPs
 *  never truncate). FAQ, llms.txt, meta description and JSON-LD all read it. */
export const DEFINITION =
  "UI Polish is an MCP server, agent skill, and 40-rule static scanner that polishes frontend UI and UX from your coding agent without touching your brand.";
export const SITE_SLOGAN = "Polish any frontend from your coding agent";
export const SITE_DESCRIPTION = DEFINITION;
export const AUTHOR = { name: "Joseph Cortez", url: "https://cortez.io" };

/** First published date and single "last updated" date shared across llms.txt,
 *  sitemap lastmod, Open Graph article timestamps, and Schema.org JSON-LD. */
export const CONTENT_PUBLISHED = "2026-01-01";
export const CONTENT_UPDATED = "2026-12-25";

export const OG_IMAGE = {
  url: abs("/opengraph-image"),
  width: 1200,
  height: 630,
  type: "image/png",
  alt: SITE_TITLE,
};

/** Canonical, Markdown alternate, Open Graph and Twitter for one page. A
 *  child's openGraph replaces the parent's wholesale, so each page sets all of
 *  it, image included. */
export function pageMetadata({
  title,
  description,
  path: url,
  absoluteTitle = false,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
}): Metadata {
  const social = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  const mdAlternate = url === "/" ? "/index.md" : `${url}.md`;
  const baseOg = { url, siteName: SITE_NAME, locale: "en_US", title: social, description, images: [OG_IMAGE] };
  const openGraph: Metadata["openGraph"] =
    type === "article"
      ? {
          ...baseOg,
          type: "article",
          publishedTime: CONTENT_PUBLISHED,
          modifiedTime: CONTENT_UPDATED,
          authors: [AUTHOR.url],
          section: "Developer Documentation",
        }
      : { ...baseOg, type: "website" };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      types: { "text/markdown": mdAlternate },
    },
    openGraph,
    twitter: { card: "summary_large_image", title: social, description, images: [OG_IMAGE] },
  };
}
