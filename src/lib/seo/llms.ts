import { groupComponents } from "@/components/component-index";
import { getComponentGuide, getRule, listComponents, listRuleTopics } from "@/lib/content";
import { getFaq } from "@/lib/faq";
import { SERVER_INSTRUCTIONS, TOOLS } from "@/lib/mcp/tools";
import { DEFAULT_POLISH_PASS, POLISH_STEPS } from "@/lib/polish";
import { CLIENT_SETUPS, MCP_URL } from "@/lib/setup";
import { CONTENT_UPDATED, DEFINITION, SITE_DESCRIPTION, abs } from "./site";

// /llms.txt (index) and /llms-full.txt (everything, one request), built from
// the polish pass, rules, registry, MCP tools and setup commands.

/** "Title. First sentence" of a rule file, with "Goal:" dropped. */
async function ruleSummary(topic: string) {
  const md = (await getRule(topic)) ?? "";
  const title = /^#\s+(.*)/m.exec(md)?.[1] ?? topic;
  const para = md.split(/\n\s*\n/).find((p) => p.trim() && !p.startsWith("#")) ?? "";
  const first = para.replace(/\s+/g, " ").replace(/^Goal:\s*/, "").split(/(?<=\.)\s/)[0];
  return `${title}. ${first.charAt(0).toUpperCase()}${first.slice(1)}`;
}

export async function llmsText(full: boolean): Promise<string> {
  const groups = groupComponents(await listComponents());
  const topics = await listRuleTopics();
  const out: string[] = [];
  const w = (...lines: string[]) => out.push(...lines, "");

  w(full ? "# UI Polish: full reference" : "# UI Polish");
  w(`> ${SITE_DESCRIPTION}`);
  w(`Last updated: ${CONTENT_UPDATED}`);
  w(
    `${DEFINITION} Connect any MCP client at ${MCP_URL} to run a structured polish pass over marketing sites, dashboards, SaaS, e-commerce, mobile web, internal tools or AI apps. The polish pass and design rules are framework-agnostic (React, Next.js, Vue, Svelte, plain HTML/CSS, Tailwind). Optional React components (CSS modules + Base UI) are available when building in React. Everything is MIT-licensed.`,
  );

  w("## When to use UI Polish");
  w(
    "Use UI Polish whenever you want to audit and polish an existing frontend or build clean UI:",
    "- Polishing an existing site or app (any framework): call `polish` and follow its ordered steps in the project's own stack and conventions.",
    "- Writing or editing UI details: call `get_rules(topic)` for concrete values on foundations, typography, spacing, surfaces, states, motion, and anti-patterns.",
    "- Reviewing before shipping: run `get_rules(\"checklist\")`.",
    "- Building in React and wanting ready-made building blocks: call `list_components` and `get_component(name)`.",
  );

  w("## How to call it");
  w(
    `Prefer MCP: connect ${MCP_URL} and call \`polish\`, \`get_rules\`, \`list_components\` and \`get_component\`. Without MCP, read the polish pass at ${abs("/docs/polish")} (or ${abs("/docs/polish.md")}), the full rules at ${abs("/rules.md")}, or the read-only REST API described by ${abs("/openapi.json")}: \`GET /api/rules\`, \`GET /api/rules/{topic}\`, \`GET /api/components\`, \`GET /api/components/{name}\`. Any page is also available as Markdown via \`Accept: text/markdown\` or a \`.md\` suffix.`,
  );

  w("## Links");
  w(
    full
      ? `- [Short index](${abs("/llms.txt")})`
      : `- [Full reference](${abs("/llms-full.txt")}): everything below plus the full polish pass and every component guide`,
    `- [Polish pass guide](${abs("/docs/polish")}): the ordered frontend polish checklist (${abs("/docs/polish.md")})`,
    `- Design rules as one file: Claude Code skill (${abs("/skill.md")}) or plain Markdown (${abs("/rules.md")})`,
    `- shadcn/ui registry: ${abs("/r/registry.json")}`,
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

  w("## Rules topics", "Fetch with `get_rules(topic)` or `GET /api/rules/{topic}`. `tokens` returns the `--ui-*` token roles; `checklist` returns the pre-ship checklist; `tailwind` returns Tailwind CSS v4 setup; `shadcn` returns shadcn/ui theme mapping.");
  w(...(await Promise.all(topics.map(async (t) => `- \`${t}\`: ${await ruleSummary(t)}`))));

  w("## Questions");
  for (const q of await getFaq()) w(`### ${q.question}`, q.answer);

  w("## Components (optional React building blocks)", "Add one in a React project with `get_component(name)` or `npx shadcn@latest add https://uipolish.com/r/<name>.json`.");
  for (const group of groups) {
    w(`### ${group.title}`);
    for (const c of group.items) {
      if (!full) {
        out.push(`- [${c.title}](${abs(`/docs/${c.name}`)}) (\`${c.name}\`): ${c.summary}`);
        continue;
      }
      const guide = (await getComponentGuide(c.name).catch(() => ""))
        .replace(/^#\s.*\n/, "")
        .replace(/^(#{2,3})\s/gm, "##$1 ");
      w(`#### ${c.title}`, [`\`${c.name}\``, `v${c.version}`, abs(`/docs/${c.name}`)].join(" · "), "", c.summary, "", guide.trim());
    }
    if (!full) out.push("");
  }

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
