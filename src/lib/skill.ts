import { getChecklist, getOpinions, getRule, getTokens } from "@/lib/content";
import { DEFAULT_POLISH_PASS } from "@/lib/polish";
import { abs } from "@/lib/seo/site";

// The polish pass and design rules as one file an agent can keep: the polish
// pass, the opinions, the tokens, every rule topic and the checklist. Served
// two ways: /skill.md (a Claude Code skill) and /rules.md (plain, for
// AGENTS.md or any other agent).

const ORDER = ["foundations", "typography", "spacing", "surfaces", "states", "motion", "antipatterns"];

export const SKILL_DESCRIPTION =
  "Polish any frontend from your coding agent: ordered polish pass and framework-agnostic design rules for motion, states, typography, spacing, surfaces, focus and anti-patterns. Use when polishing, writing, changing or reviewing any user interface.";

let cachedBody: string | null = null;

async function body() {
  if (cachedBody) return cachedBody;
  const rules = await Promise.all(ORDER.map(async (t) => (await getRule(t)) ?? ""));
  const opinions = (await getOpinions()).map((o) => `- **${o.title}** ${o.body}`).join("\n");
  cachedBody =
    [
      "# UI Polish design rules",
      `Framework-agnostic design rules and a frontend polish pass, with concrete values. Follow the polish pass below when auditing an existing frontend, read the rule section for what you're touching, and run the checklist at the end. Optional React components: ${abs("/")}.`,
      DEFAULT_POLISH_PASS.trim(),
      "## Opinions",
      opinions,
      "## Tokens",
      "Every rule names these roles. Map them onto variables the project already has, or add the file once.",
      "```css\n" + (await getTokens()) + "```",
      ...rules.map((r) => r.trim()),
      (await getChecklist()).trim(),
    ].join("\n\n") + "\n";
  return cachedBody;
}

export async function rulesMarkdown() {
  return body();
}

export async function skillMarkdown() {
  return `---\nname: ui-polish\ndescription: ${JSON.stringify(SKILL_DESCRIPTION)}\n---\n\n${await body()}`;
}
