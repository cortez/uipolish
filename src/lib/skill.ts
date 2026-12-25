import { getChecklist, getOpinions, getRule } from "@/lib/content";
import { DEFAULT_POLISH_PASS } from "@/lib/polish";
import { abs } from "@/lib/seo/site";

// The polish pass and craft rules as one file an agent can keep: the polish
// pass, the ten principles, every rule topic and the checklist. Served two
// ways: /skill.md (agent skill) and /rules.md (plain Markdown).

const ORDER = ["foundations", "spacing", "typography", "surfaces", "states", "accessibility", "motion", "copy", "antipatterns", "details"];

export const SKILL_DESCRIPTION =
  "Universal single-run UI & UX craft pass for coding agents: establish visual hierarchy, consolidate duplicated primitives, fix concentric radii, padding, form/table ergonomics, and CLS, and add lightweight fail-safe motion across every screen without overwriting the project's brand.";

let cachedBody: string | null = null;

async function body() {
  if (cachedBody) return cachedBody;
  const rules = await Promise.all(ORDER.map(async (t) => (await getRule(t)) ?? ""));
  const principles = (await getOpinions()).map((o) => `- **${o.title}** ${o.body}`).join("\n");
  cachedBody =
    [
      "# UI Polish design rules",
      `Framework-agnostic, brand-neutral UI and UX craft rules and a complete single-run polish sweep. Upgrade canonical shared primitives first, walk every route, modal, form, and table in order, read the rule section for what you're touching, and verify every item in the checklist at the end. Site: ${abs("/")}.`,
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
