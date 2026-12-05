import { getComponentGuide, getComponentMeta } from "@/lib/content";
import { DEFAULT_POLISH_PASS } from "@/lib/polish";
import { isRetiredDoc } from "@/lib/retired";
import { rulesMarkdown, skillMarkdown } from "@/lib/skill";
import { llmsText } from "./llms";
import { abs } from "./site";

// Every page as Markdown, for agents that send Accept: text/markdown or add
// .md to a path (src/proxy.ts sends both here). Built from the same sources
// as the pages, so the two say the same thing.

async function component(name: string) {
  const meta = await getComponentMeta(name);
  if (!meta || meta.primitive) return null;
  const guide = (await getComponentGuide(name)).replace(/^#\s.*\n+/, "");
  return (
    [
      `# ${meta.title}`,
      meta.summary,
      `v${meta.version} · Add it in React: ask your agent for the ${meta.title.toLowerCase()} (MCP \`get_component("${meta.name}")\`, or GET ${abs(`/api/components/${meta.name}`)}).`,
      guide.trim(),
    ].join("\n\n") + "\n"
  );
}

function retiredDoc(name: string) {
  return (
    [
      "# This page has moved",
      `\`/docs/${name}\` is no longer a separate page. UI Polish focuses on polishing any frontend over MCP, framework-agnostic design rules, and optional React components.`,
      "Everything is MIT-licensed.",
      `See [UI Polish](${abs("/")}) or the [polish pass](${abs("/docs/polish")}).`,
    ].join("\n\n") + "\n"
  );
}

/** The Markdown for a site path, or null when there's no such page. */
export async function markdownFor(path: string): Promise<string | null> {
  const clean = path.replace(/\/+$/, "") || "/";
  if (clean === "/") return llmsText(false);
  if (clean === "/skill") return skillMarkdown();
  if (clean === "/rules") return rulesMarkdown();
  if (clean === "/docs/polish") return DEFAULT_POLISH_PASS;
  const doc = /^\/docs\/([a-z0-9-]+)$/.exec(clean);
  if (doc) {
    if (isRetiredDoc(doc[1])) return retiredDoc(doc[1]);
    return component(doc[1]);
  }
  return null;
}

export const notFoundMarkdown = (path: string) => `# Page not found

There is no page at \`${path}\` on UI Polish. It may have moved, or the address may have a typo.

- Polish pass guide: ${abs("/docs/polish.md")}
- What UI Polish is and how to use it: ${abs("/llms.txt")}
- Every page, as a list: ${abs("/sitemap.xml")}
- Home: ${abs("/")}
- REST API: ${abs("/openapi.json")}
`;
