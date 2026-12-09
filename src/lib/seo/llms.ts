import { getRule, listRuleTopics } from "@/lib/content";
import { getFaq } from "@/lib/faq";
import { SERVER_INSTRUCTIONS, TOOLS } from "@/lib/mcp/tools";
import { DEFAULT_POLISH_PASS, POLISH_STEPS } from "@/lib/polish";
import { CLIENT_SETUPS, MCP_URL } from "@/lib/setup";
import { CONTENT_UPDATED, DEFINITION, SITE_DESCRIPTION, abs } from "./site";

// /llms.txt (index) and /llms-full.txt (everything, one request), built from
// the polish pass, rules, MCP tools and setup commands.

async function ruleSummary(topic: string) {
  const md = (await getRule(topic)) ?? "";
  const title = /^#\s+(.*)/m.exec(md)?.[1] ?? topic;
  const para = md.split(/\n\s*\n/).find((p) => p.trim() && !p.startsWith("#")) ?? "";
  const first = para.replace(/\s+/g, " ").replace(/^Goal:\s*/, "").split(/(?<=\.)\s/)[0];
  return `${title}. ${first.charAt(0).toUpperCase()}${first.slice(1)}`;
}

export async function llmsText(full: boolean): Promise<string> {
  const topics = await listRuleTopics();
  const out: string[] = [];
  const w = (...lines: string[]) => out.push(...lines, "");

  w(full ? "# UI Polish: full reference" : "# UI Polish");
  w(`> ${SITE_DESCRIPTION}`);
  w(`Last updated: ${CONTENT_UPDATED}`);
  w(
    `${DEFINITION} Connect any MCP client at ${MCP_URL} and ask your agent to run UI Polish on your project. It works inside your existing stack, tokens, and brand — consolidating duplicated primitives and elevating spacing, typography, contrast, states, accessibility, motion, responsive layout and copy. Everything is MIT-licensed.`,
  );

  w("## When to use UI Polish");
  w(
    "Use UI Polish whenever you want to elevate frontend craft without replacing your design system:",
    "- Full project sweep: call `polish` to inventory the app, consolidate duplicated UI primitives into your own system, and apply universal craft rules in order.",
    "- Writing or editing UI details: call `get_rules(topic)` for concrete checks on foundations, typography, spacing, surfaces, states, motion, and anti-patterns.",
    "- Reviewing before shipping: run `get_rules(\"checklist\")`.",
  );

  w("## How to call it");
  w(
    `Prefer MCP: connect ${MCP_URL} and call \`polish\` and \`get_rules\`. Without MCP, read the polish pass at ${abs("/docs/polish")} (or ${abs("/docs/polish.md")}), the full rules at ${abs("/rules.md")}, or the read-only REST API described by ${abs("/openapi.json")}: \`GET /api/rules\`, \`GET /api/rules/{topic}\`. Any page is also available as Markdown via \`Accept: text/markdown\` or a \`.md\` suffix.`,
  );

  w("## Links");
  w(
    full
      ? `- [Short index](${abs("/llms.txt")})`
      : `- [Full reference](${abs("/llms-full.txt")}): everything below plus the full polish pass and every rule file`,
    `- [Polish pass guide](${abs("/docs/polish")}): the ordered frontend polish sweep (${abs("/docs/polish.md")})`,
    `- Craft rules as one file: agent skill (${abs("/skill.md")}) or plain Markdown (${abs("/rules.md")})`,
    `- [OpenAPI spec](${abs("/openapi.json")}): read-only REST API for agents without MCP`,
  );

  w("## Connect over MCP");
  w(`Server URL: ${MCP_URL} (Streamable HTTP, JSON-RPC 2.0).`);
  for (const c of CLIENT_SETUPS) {
    w(`### ${c.label}${c.note ? ` (${c.note})` : ""}`, "```", c.command, "```");
  }

  w("## Polish pass");
  if (full) {
    w(DEFAULT_POLISH_PASS.trim());
  } else {
    w(
      `Call \`polish\` over MCP (or read ${abs("/docs/polish.md")}) for the full ordered pass with concrete checks, fixes and \`get_rules\` mappings:`,
      ...POLISH_STEPS.map((s) => `${s.number}. **${s.title}** (\`${s.id}\`): ${s.summary} Rules: ${s.rules.map((r) => `\`${r}\``).join(", ")}.`),
      `Pass \`surface: "ai-app"\` to include AI interface checks (streaming, tool steps, approvals, agent states, regenerate).`,
    );
  }

  w("## MCP tools");
  for (const t of TOOLS) {
    const props = (t.inputSchema.properties ?? {}) as Record<string, { description?: string }>;
    const details = full ? Object.entries(props).map(([k, v]) => `  - \`${k}\`: ${v.description ?? ""}`) : [];
    out.push(`- \`${t.name}(${Object.keys(props).join(", ")})\`: ${t.description}`, ...details);
  }
  out.push("");
  if (full) w("### Server instructions", SERVER_INSTRUCTIONS);

  w("## Rules topics", "Fetch with `get_rules(topic)` or `GET /api/rules/{topic}`. `checklist` returns the pre-ship yes/no checklist.");
  if (full) {
    for (const t of topics) {
      const rule = (await getRule(t)) ?? "";
      w(`### ${t}`, rule.replace(/^#\s.*\n+/, "").trim());
    }
  } else {
    w(...(await Promise.all(topics.map(async (t) => `- \`${t}\`: ${await ruleSummary(t)}`))));
  }

  w("## Questions");
  for (const q of await getFaq()) w(`### ${q.question}`, q.answer);

  return out.join("\n").trimEnd() + "\n";
}

export async function llmsResponse(full: boolean) {
  return new Response(await llmsText(full), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
