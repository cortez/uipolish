export const MCP_URL = "https://uipolish.com/mcp";

export type ClientSetup = {
  id: string;
  label: string;
  note?: string;
  command: string;
};

/** One-line setup per client, shown directly on the home page and in llms.txt. */
export const CLIENT_SETUPS: readonly ClientSetup[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    command: `claude mcp add --transport http ui-polish ${MCP_URL}`,
  },
  {
    id: "cursor",
    label: "Cursor",
    note: "In .cursor/mcp.json",
    command: `{ "mcpServers": { "ui-polish": { "url": "${MCP_URL}" } } }`,
  },
  {
    id: "antigravity",
    label: "Antigravity",
    note: "In mcp_config.json",
    command: `{ "mcpServers": { "ui-polish": { "serverUrl": "${MCP_URL}" } } }`,
  },
  {
    id: "codex",
    label: "Codex",
    command: `codex mcp add ui-polish --url ${MCP_URL}`,
  },
  {
    id: "other",
    label: "Any MCP client",
    note: "Streamable HTTP URL",
    command: MCP_URL,
  },
] as const;
