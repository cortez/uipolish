import type { Metadata } from "next";

// Site facts every crawler-facing surface reads, so canonicals, sitemap,
// robots, llms.txt and JSON-LD can't drift apart.

/** Absolute origin, no trailing slash. Previews and dev name production too. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://uipolish.com").replace(/\/+$/, "");
}

export const abs = (p: string) => `${siteUrl()}${p.startsWith("/") ? p : `/${p}`}`;

export const SITE_NAME = "UI Polish";
export const GITHUB_URL = "https://github.com/cortez/uipolish";
export const SITE_TITLE = "UI Polish — Polish any frontend from your coding agent";
/** The one sentence that says what UI Polish is. The home page, FAQ, llms.txt
 *  and structured data all read this definition. */
export const DEFINITION =
  "UI Polish is an MCP server and design rule set that runs a design polish pass over any frontend from your coding agent, with optional React components.";
export const SITE_SLOGAN = "Polish any frontend from your coding agent";
export const SITE_DESCRIPTION = DEFINITION;
export const AUTHOR = { name: "Joseph Cortez", url: "https://cortez.io" };

/** Clip to snippet length at a word boundary. */
export function clip(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

/** One share image for every page, rendered from src/app/opengraph-image.tsx. */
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

export const NO_INDEX = { index: false, follow: false } as const;

/** The one "last updated" date: llms.txt, sitemap lastmod
 *  and TechArticle dateModified. */
export const CONTENT_UPDATED = "2026-12-05";
