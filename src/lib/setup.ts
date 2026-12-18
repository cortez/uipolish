export const MCP_URL = "https://uipolish.com/mcp";
export const SKILL_URL = "https://uipolish.com/skill.md";
export const SKILLS_INSTALL = "npx skills add cortez/uipolish";

/** Universal zero-setup prompt: uses MCP when connected, or falls back directly to skill.md. */
export const AGENT_PROMPT = `Use ${MCP_URL} if connected, or read ${SKILL_URL}, and run a UI Polish pass on this project. Keep our design system and brand.`;

export type ClientSetup = {
  id: string;
  label: string;
  note?: string;
  command: string;
};

/** One-line MCP & skill setup per client, surfaced in llms.txt and docs. */
export const CLIENT_SETUPS: readonly ClientSetup[] = [
  {
    id: "skills",
    label: "Agent Skill",
    note: "Claude Code, Cursor, Antigravity, Codex",
    command: SKILLS_INSTALL,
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
    note: "Streamable HTTP URL",
    command: MCP_URL,
  },
] as const;
