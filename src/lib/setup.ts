export const MCP_URL = "https://uipolish.com/mcp";
export const SKILL_URL = "https://uipolish.com/skill.md";
export const SKILLS_INSTALL = "npx skills add cortez/uipolish";
export const CLI_INIT = "npx github:cortez/uipolish init";
export const CLI_SCAN = "npx github:cortez/uipolish";

/** Universal zero-setup prompt: uses MCP when connected, or falls back directly to skill.md. */
export const AGENT_PROMPT = `Use ${MCP_URL} if connected (call \`polish\` with \`includeRules: true\` and batch \`audit_code\`), or read ${SKILL_URL}, and run a full UI Polish pass on this codebase while keeping our brand and design system intact: build a complete route/component ledger (never grep-and-bail), consolidate duplicated UI primitives and double-boxed containers into our canonical components, enforce concentric border-radii (inner = max(0, outer - padding)) and equal 3-sided insets, equalize sibling control heights and 1:1 icon buttons, eliminate load, hydration, and interaction CLS, add lightweight interruptible motion where appropriate (0ms on keyboard shortcuts, fail-safe sliding pills, grid-template-rows disclosures, origin-aware popovers), stress-test worst-case data and mobile/dark states, and verify every changed screen in a second adversarial review pass.`;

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
