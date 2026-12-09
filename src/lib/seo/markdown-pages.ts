import { DEFAULT_POLISH_PASS } from "@/lib/polish";
import { rulesMarkdown, skillMarkdown } from "@/lib/skill";
import { llmsText } from "./llms";
import { abs } from "./site";

// Every page as Markdown, for agents that send Accept: text/markdown or add
// .md to a path (src/proxy.ts sends both here).

/** The Markdown for a site path, or null when there's no such page. */
export async function markdownFor(path: string): Promise<string | null> {
  const clean = path.replace(/\/+$/, "") || "/";
  if (clean === "/") return llmsText(false);
  if (clean === "/skill") return skillMarkdown();
  if (clean === "/rules") return rulesMarkdown();
  if (clean === "/docs/polish") return DEFAULT_POLISH_PASS;
  return null;
}

export const notFoundMarkdown = (path: string) => `# Page not found

There is no page at \`${path}\` on UI Polish.

- Polish pass: ${abs("/docs/polish.md")}
- Agent index: ${abs("/llms.txt")}
- Skill file: ${abs("/skill.md")}
- REST API: ${abs("/openapi.json")}
- Sitemap: ${abs("/sitemap.xml")}
- Home: ${abs("/")}
`;
