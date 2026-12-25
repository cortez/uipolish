import { getRule, listRuleTopics } from "@/lib/content";
import { getFaq } from "@/lib/faq";
import { PROMPTS, SERVER_INSTRUCTIONS, TOOLS } from "@/lib/mcp/tools";
import { DEFAULT_POLISH_PASS, POLISH_STEPS } from "@/lib/polish";
import { CLIENT_SETUPS, MCP_URL, SKILLS_INSTALL } from "@/lib/setup";
import { CONTENT_UPDATED, GITHUB_URL, SITE_DESCRIPTION, abs } from "./site";

// /llms.txt (index) and /llms-full.txt (everything, one request), built from
// the polish pass, rules, MCP tools and skill setup commands.

async function ruleSummary(topic: string) {
  const md = (await getRule(topic)) ?? "";
  const title = /^#\s+(.*)/m.exec(md)?.[1] ?? topic;
  const para = md.split(/\n\s*\n/).find((p) => p.trim() && !p.startsWith("#")) ?? "";
  const first = para.replace(/\s+/g, " ").replace(/^Goal:\s*/, "").split(/(?<=\.)\s/)[0];
  return `${title}. ${first.charAt(0).toUpperCase()}${first.slice(1)}`;
}

const cachedLlms = new Map<boolean, string>();

export async function llmsText(full: boolean): Promise<string> {
  const hit = cachedLlms.get(full);
  if (hit) return hit;

  const topics = await listRuleTopics();
  const out: string[] = [];
  const w = (...lines: string[]) => out.push(...lines, "");
  const promptList = PROMPTS.map((p) => `\`/${p.name}\``).join(" / ");

  w(full ? "# UI Polish: full reference" : "# UI Polish");
  w(`> ${SITE_DESCRIPTION}`);
  w(`Last updated: ${CONTENT_UPDATED}`);
  w(
    `Connect any MCP client at ${MCP_URL}, install the skill (\`${SKILLS_INSTALL}\`), or run \`npx github:cortez/uipolish init\` and ask your agent to run UI Polish on your project. It works inside your existing stack, tokens, and brand, clarifying visual hierarchy and UX flows, consolidating duplicated primitives, and elevating spacing, typography, contrast, zero-CLS states, accessibility, motion, responsive layout and copy in one complete pass. Everything is MIT-licensed.`,
  );

  w("## When to use UI Polish");
  w(
    "Use UI Polish whenever you want to elevate frontend UI and UX craft without replacing your design system:",
    "- Complete single-run sweep: call `polish` (or use the `uipolish` skill) to inventory the app, upgrade canonical shared primitives first, and apply universal UI/UX craft rules across every screen in order (active rule guides bundle automatically over MCP).",
    "- Read-only UI audit or PR review: call `polish` with `mode: \"review\"` for a severity-ranked Before / After / Why table without modifying source files.",
    "- Deterministic 38-rule static scan: call `audit_code({ files })` over MCP or run `npx github:cortez/uipolish` in the terminal/CI.",
    "- Writing or editing UI details: call `get_rules(topic)` (or `get_rules({ topics: [...] })` to batch multiple topics) for concrete checks on foundations, typography, spacing, surfaces, states, accessibility, motion, details, copy, and anti-patterns.",
    "- Reviewing before shipping: run `get_rules(\"checklist\")`.",
  );

  w("## How to call it");
  w(
    `Prefer MCP or the Agent Skill: connect ${MCP_URL} (exposes \`polish\`, \`get_rules\`, \`audit_code\`, slash prompts ${promptList}, and \`uipolish://rules/*\` resources) or install the skill via \`${SKILLS_INSTALL}\` (also served as one file at ${abs("/skill.md")}). Without MCP, read ${abs("/docs/polish")} (${abs("/docs/polish.md")}), individual rule Markdown files at \`${abs("/rules/{topic}.md")}\`, or the read-only REST API described by ${abs("/openapi.json")}: \`GET /api/rules\`, \`GET /api/rules/{topic}\`.`,
  );

  w("## Links");
  w(
    full
      ? `- [Short index](${abs("/llms.txt")})`
      : `- [Full reference](${abs("/llms-full.txt")}): everything below plus the full polish pass and every rule file`,
    `- [Agent skill](${abs("/skill.md")}): single-file installable skill (or \`${SKILLS_INSTALL}\`)`,
    `- [Polish pass guide](${abs("/docs/polish")}): the ordered frontend polish sweep (${abs("/docs/polish.md")})`,
    `- [All craft rules](${abs("/rules.md")}): plain Markdown rulebook`,
    `- [OpenAPI spec](${abs("/openapi.json")}): read-only REST API for agents without MCP`,
    `- [MCP server card](${abs("/.well-known/mcp.json")}): machine-readable MCP endpoint, tools, and prompts`,
    `- [Agent Skills index](${abs("/.well-known/agent-skills/index.json")}): Agent Skills 0.2.0 manifest with SHA-256 digest`,
    `- [GitHub repository](${GITHUB_URL}): MIT-licensed source, zero-dependency CLI scanner, and offline stdio MCP server`,
  );

  w("## Install Skill or Connect MCP");
  w(`MCP Server URL: ${MCP_URL} (Streamable HTTP, JSON-RPC 2.0).`);
  for (const c of CLIENT_SETUPS) {
    w(`### ${c.label}${c.note ? ` (${c.note})` : ""}`, "```", c.command, "```");
  }

  w("## Polish pass");
  if (full) {
    w(DEFAULT_POLISH_PASS.trim());
  } else {
    w(
      `Call \`polish\` over MCP (or read ${abs("/docs/polish.md")}) for the full ordered pass with bundled craft rules, concrete checks, fixes and \`get_rules\` mappings:`,
      ...POLISH_STEPS.map((s) => `${s.number}. **${s.title}** (\`${s.id}\`): ${s.summary} Rules: ${s.rules.map((r) => `\`${r}\``).join(", ")}.`),
      `Pass \`surface: "ai-app"\` to include AI interface checks (streaming, tool steps, approvals, agent states, regenerate). Pass \`mode: "review"\` for a read-only audit.`,
    );
  }

  w("## MCP tools & prompts");
  for (const t of TOOLS) {
    const props = (t.inputSchema.properties ?? {}) as Record<string, { description?: string }>;
    const details = full ? Object.entries(props).map(([k, v]) => `  - \`${k}\`: ${v.description ?? ""}`) : [];
    out.push(`- \`${t.name}(${Object.keys(props).join(", ")})\`: ${t.description}`, ...details);
  }
  for (const p of PROMPTS) {
    out.push(`- Prompt \`/${p.name}\`: ${p.description}`);
  }
  out.push("");
  if (full) w("### Server instructions", SERVER_INSTRUCTIONS);

  w(
    "## Rules topics",
    `Fetch with \`get_rules(topic)\`, \`GET /api/rules/{topic}\`, or \`${abs("/rules/{topic}.md")}\`. \`checklist\` returns the pre-ship yes/no checklist.`,
  );
  if (full) {
    for (const t of topics) {
      const rule = (await getRule(t)) ?? "";
      w(`### ${t}`, rule.replace(/^#\s.*\n+/, "").trim());
    }
  } else {
    w(...(await Promise.all(topics.map(async (t) => `- [\`${t}\`](${abs(`/rules/${t}.md`)}): ${await ruleSummary(t)}`))));
  }

  w("## Questions");
  for (const q of await getFaq()) w(`### ${q.question}`, q.answer);

  const rendered = out.join("\n").trimEnd() + "\n";
  cachedLlms.set(full, rendered);
  return rendered;
}

export async function llmsResponse(full: boolean) {
  return new Response(await llmsText(full), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
