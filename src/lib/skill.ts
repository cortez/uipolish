import { getChecklist, getOpinions, getRule } from "@/lib/content";
import { DEFAULT_POLISH_PASS } from "@/lib/polish";
import { abs } from "@/lib/seo/site";

// The polish pass and craft rules as one file an agent can keep: the polish
// pass, the ten principles, every rule topic and the checklist. Served two
// ways: /skill.md (agent skill) and /rules.md (plain Markdown).

const ORDER = ["foundations", "spacing", "typography", "surfaces", "states", "accessibility", "motion", "copy", "antipatterns", "details"];

export const SKILL_DESCRIPTION =
  "Universal frontend craft sweep for coding agents: ordered polish pass and brand-neutral rules for spacing, typography, contrast, states, accessibility, motion, responsive layout and copy. Use when polishing, writing, changing or reviewing any user interface.";

let cachedBody: string | null = null;

async function body() {
  if (cachedBody) return cachedBody;
  const rules = await Promise.all(ORDER.map(async (t) => (await getRule(t)) ?? ""));
  const principles = (await getOpinions()).map((o) => `- **${o.title}** ${o.body}`).join("\n");
  cachedBody =
    [
      "# UI Polish design rules",
      `Framework-agnostic, brand-neutral frontend craft rules and an ordered polish sweep. Follow the polish pass below when auditing an existing frontend, read the rule section for what you're touching, and run the checklist at the end. Site: ${abs("/")}.`,
      DEFAULT_POLISH_PASS.trim(),
      "## Principles",
      principles,
      ...rules.map((r) => r.trim()),
      (await getChecklist()).trim(),
    ].join("\n\n") + "\n";
  return cachedBody;
}

export async function rulesMarkdown() {
  return body();
}

export async function skillMarkdown() {
  return `---\nname: uipolish\ndescription: ${JSON.stringify(SKILL_DESCRIPTION)}\n---\n\n${await body()}`;
}
