import {
  AUTHOR,
  CONTENT_PUBLISHED,
  CONTENT_UPDATED,
  GITHUB_URL,
  GLAMA_URL,
  OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SLOGAN,
  SITE_TITLE,
  SITE_VERSION,
  abs,
  siteUrl,
} from "./site";

// Schema.org nodes joined by @id. @id only resolves inside one document, so
// every page's graph includes every Organization, WebSite, and SoftwareApplication
// node that any node in that graph points at.

const id = (frag: string) => `${siteUrl()}/#${frag}`;
const person = { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url };

const organization = () => ({
  "@type": "Organization",
  "@id": id("organization"),
  name: SITE_NAME,
  alternateName: "uipolish",
  slogan: SITE_SLOGAN,
  url: siteUrl(),
  sameAs: [GITHUB_URL, GLAMA_URL],
  description: SITE_DESCRIPTION,
  logo: { "@type": "ImageObject", url: abs("/apple-icon"), width: 180, height: 180 },
  founder: person,
});

const website = () => ({
  "@type": "WebSite",
  "@id": id("website"),
  name: SITE_NAME,
  url: siteUrl(),
  description: SITE_DESCRIPTION,
  publisher: { "@id": id("organization") },
  inLanguage: "en",
});

const software = () => ({
  "@type": "SoftwareApplication",
  "@id": id("software"),
  name: SITE_NAME,
  softwareVersion: SITE_VERSION,
  url: siteUrl(),
  downloadUrl: GITHUB_URL,
  installUrl: abs("/skill.md"),
  softwareHelp: { "@type": "CreativeWork", url: abs("/docs/polish") },
  description: SITE_DESCRIPTION,
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "Frontend UI and UX polish MCP server, static scanner, and brand-neutral agent skill",
  slogan: SITE_SLOGAN,
  keywords: "MIT license, MCP, Agent Skills, frontend polish, UI, UX, design rules, coding agents, Claude Code, Cursor, Antigravity, Codex, Copilot, CSS, accessibility",
  operatingSystem: "Any",
  softwareRequirements: "Any frontend stack with an Agent Skills or MCP-compatible coding agent, or Node.js 20+ for the CLI",
  featureList: [
    "12-step single-run frontend UI and UX polish pass",
    "38-rule zero-dependency static craft scanner for CSS, JSX/TSX, HTML, Vue, Svelte, and Astro",
    "Streamable HTTP and offline stdio Model Context Protocol (MCP) server",
    "Installable Agent Skill for Claude Code, Cursor, Antigravity, Codex, and GitHub Copilot",
    "Read-only UI review mode for pull requests",
    "Brand-preserving edits that keep existing design tokens, palette, and typography",
  ],
  datePublished: CONTENT_PUBLISHED,
  dateModified: CONTENT_UPDATED,
  image: OG_IMAGE.url,
  publisher: { "@id": id("organization") },
  author: person,
  isAccessibleForFree: true,
  license: "https://opensource.org/licenses/MIT",
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD", url: siteUrl() },
});

export const homeLd = () => [
  organization(),
  website(),
  software(),
  {
    "@type": "WebPage",
    "@id": id("webpage"),
    url: siteUrl(),
    name: SITE_TITLE,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    datePublished: CONTENT_PUBLISHED,
    dateModified: CONTENT_UPDATED,
    isPartOf: { "@id": id("website") },
    about: { "@id": id("software") },
    mainEntity: { "@id": id("software") },
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1"] },
  },
];

/** A docs page: TechArticle, WebPage, and BreadcrumbList ([label, path], root first). */
export function docsLd(a: {
  path: string;
  headline: string;
  description: string;
  dateModified: string;
  datePublished?: string;
  sections?: string[];
  trail: [string, string][];
}) {
  const pageUrl = abs(a.path);
  const webpageId = `${pageUrl}#webpage`;
  const articleId = `${pageUrl}#article`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const published = a.datePublished ?? CONTENT_PUBLISHED;

  return [
    organization(),
    website(),
    software(),
    {
      "@type": "WebPage",
      "@id": webpageId,
      url: pageUrl,
      name: a.headline,
      description: a.description,
      inLanguage: "en",
      datePublished: published,
      dateModified: a.dateModified,
      isPartOf: { "@id": id("website") },
      breadcrumb: { "@id": breadcrumbId },
      mainEntity: { "@id": articleId },
    },
    {
      "@type": "TechArticle",
      "@id": articleId,
      headline: a.headline,
      description: a.description,
      url: pageUrl,
      mainEntityOfPage: { "@id": webpageId },
      image: OG_IMAGE.url,
      inLanguage: "en",
      proficiencyLevel: "Beginner",
      datePublished: published,
      dateModified: a.dateModified,
      ...(a.sections?.length ? { articleSection: a.sections } : {}),
      isPartOf: { "@id": id("website") },
      author: { "@id": id("organization") },
      publisher: { "@id": id("organization") },
      about: { "@id": id("software") },
      speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "article header p"] },
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: a.trail.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(p) })),
    },
  ];
}

/** One <script type="application/ld+json">. `<` is escaped so no string can close the tag. */
export function JsonLd({ nodes }: { nodes: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
