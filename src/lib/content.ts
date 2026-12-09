import bundle from "@/lib/content-bundle.json";

// foundation/ is bundled into content-bundle.json at build time
// (scripts/bundle-content.mjs), so the MCP server, API routes and
// Markdown twins do zero disk I/O at request time.

type ContentBundle = {
  rules: Record<string, string>;
  foundation: {
    "opinions.md": string;
    "checklist.md": string;
  };
};

const DATA = bundle as unknown as ContentBundle;
const RULE_TOPICS = Object.keys(DATA.rules).sort();

export type Opinion = { title: string; body: string };

const OPINIONS: Opinion[] = DATA.foundation["opinions.md"]
  .split("\n")
  .map((l) => /^- \*\*(.+?)\*\* (.+)$/.exec(l))
  .filter((m): m is RegExpExecArray => m !== null)
  .map((m) => ({ title: m[1], body: m[2] }));

export async function listRuleTopics(): Promise<string[]> {
  return RULE_TOPICS;
}

export async function getRule(topic: string): Promise<string | null> {
  return Object.hasOwn(DATA.rules, topic) ? DATA.rules[topic] : null;
}

export async function getOpinions(): Promise<Opinion[]> {
  return OPINIONS;
}

export async function getChecklist(): Promise<string> {
  return DATA.foundation["checklist.md"];
}
