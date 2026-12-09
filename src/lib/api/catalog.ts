import { getChecklist, getRule, listRuleTopics } from "@/lib/content";
import { DEFAULT_POLISH_PASS } from "@/lib/polish";

// What the REST API serves, from the same rules the MCP tools read.

export const RULE_TOPICS_EXTRA = ["polish", "checklist"] as const;

export async function ruleTopics() {
  return [...(await listRuleTopics()), ...RULE_TOPICS_EXTRA];
}

export async function rule(topic: string): Promise<{ format: "markdown"; content: string } | null> {
  if (topic === "polish") return { format: "markdown", content: DEFAULT_POLISH_PASS };
  if (topic === "checklist") return { format: "markdown", content: await getChecklist() };
  const content = await getRule(topic);
  return content ? { format: "markdown", content } : null;
}
