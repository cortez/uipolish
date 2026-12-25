export const MCP_URL = "https://uipolish.com/mcp";
export const SKILL_URL = "https://uipolish.com/skill.md";
export const SKILLS_INSTALL = "npx skills add cortez/uipolish";
export const CLI_INIT = "npx github:cortez/uipolish init";
export const CLI_SCAN = "npx github:cortez/uipolish";

/** Universal zero-setup prompt: uses MCP when connected, or falls back directly to skill.md. */
export const AGENT_PROMPT = `Use ${MCP_URL} if connected (call \`polish\` and batch \`audit_code\`), or read ${SKILL_URL}, and run a complete, end-to-end UI Polish pass across this entire frontend in one go while keeping our brand and design system intact: (1) build a full file ledger of every route, modal/sheet, form, table, and shared UI primitive and run a baseline static scan (never grep-and-bail or stop after 1–2 sample files), (2) upgrade global CSS and canonical shared primitives first, collapsing duplicated one-off controls and box-in-a-box containers, (3) refine every screen's UI hierarchy and UX flows (at most one primary CTA per surface, 3-tier text contrast, switches vs checkboxes & segmented controls for 2–4 options, right-aligned tabular numeric table columns, trimmed/clearable search, URL-synced filters/tabs, non-dead-end back/breadcrumb navigation, and bounded scrollable modals), (4) enforce concentric nested border-radii (inner = max(0, outer - inset)), equal 3-sided insets ((outerHeight - innerHeight) / 2), pixel-exact sibling control heights (1:1 icon buttons), and zero load/hydration/interaction CLS, (5) elevate flat interactive primitives with lightweight fail-safe motion (0ms on keyboard shortcuts & context menus, sliding pills, grid-template-rows disclosures, origin-aware popovers), and (6) verify with live 1440px/375px light+dark checks (when runnable), build/tests, and a second adversarial review pass before summarizing.`;

export type ClientSetup = {
  id: string;
  label: string;
  note?: string;
  command: string;
};

/** One-line MCP, skill & CLI setup per client, surfaced in llms.txt and docs. */
export const CLIENT_SETUPS: readonly ClientSetup[] = [
  {
    id: "skills",
    label: "Agent Skill",
    note: "Claude Code, Cursor, Antigravity, Codex, Windsurf, Copilot",
    command: SKILLS_INSTALL,
  },
  {
    id: "init",
    label: "One-command repo setup",
    note: "Writes .mcp.json + local .agents/skills/uipolish",
    command: CLI_INIT,
  },
  {
    id: "scan",
    label: "Static craft scanner",
    note: "Zero-setup CLI & CI check (<100ms)",
    command: CLI_SCAN,
  },
  {
    id: "claude-code",
    label: "Claude Code MCP",
    command: `claude mcp add --transport http uipolish ${MCP_URL}`,
  },
  {
    id: "cursor",
    label: "Cursor MCP",
    note: "In .cursor/mcp.json",
    command: `{ "mcpServers": { "uipolish": { "url": "${MCP_URL}" } } }`,
  },
  {
    id: "antigravity",
    label: "Antigravity MCP",
    note: "In mcp_config.json",
    command: `{ "mcpServers": { "uipolish": { "serverUrl": "${MCP_URL}" } } }`,
  },
  {
    id: "codex",
    label: "Codex MCP",
    command: `codex mcp add uipolish --url ${MCP_URL}`,
  },
  {
    id: "other",
    label: "Any MCP client",
    note: "Streamable HTTP URL (or `npx github:cortez/uipolish mcp` for offline stdio)",
    command: MCP_URL,
  },
] as const;
