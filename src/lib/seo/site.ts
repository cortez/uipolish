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
export const SITE_TITLE = "UI Polish · Polish any frontend from your coding agent";
/** The one sentence that says what UI Polish is. The home page, FAQ, llms.txt
 *  and structured data all read this definition. */
export const DEFINITION =
  "UI Polish is an MCP server, installable agent skill, and static craft scanner for coding agents. It audits and fixes frontend UI and UX in any stack without overwriting your design system.";
export const SITE_SLOGAN = "Polish any frontend from your coding agent";
export const SITE_DESCRIPTION = DEFINITION;
export const AUTHOR = { name: "Joseph Cortez", url: "https://cortez.io" };

export const OG_IMAGE = {
  url: abs("/opengraph-image"),
  width: 1200,
  height: 630,
  type: "image/png",
  alt: SITE_TITLE,
};

/** Canonical, Open Graph and Twitter for one page. A child's openGraph replaces
 *  the parent's wholesale, so each page sets all of it, image included. */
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
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: { type, url, siteName: SITE_NAME, locale: "en_US", title: social, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: social, description, images: [OG_IMAGE.url] },
  };
}


/** The one "last updated" date: llms.txt, sitemap lastmod
 *  and TechArticle dateModified. */
export const CONTENT_UPDATED = "2026-12-25";
