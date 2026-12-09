# UI Polish

Polish any frontend from your coding agent. Connect Claude Code, Cursor,
Antigravity, Codex or any MCP client to run an ordered, brand-neutral craft
sweep over marketing sites, dashboards, SaaS, e-commerce, mobile web, internal
tools and AI apps.

UI Polish works in any stack (React, Next.js, Vue, Svelte, Astro, Tailwind,
plain HTML/CSS) without overwriting your design system, palette, fonts, or
component library.

[Site](https://uipolish.com) · [Polish guide](https://uipolish.com/docs/polish) · [Design rules](foundation/rules)

## Connect

Paste this into your coding agent:

```text
Connect https://uipolish.com/mcp and run UI Polish on this project. Keep our design system and brand.
```

Or add the remote MCP server directly (`https://uipolish.com/mcp`):

- **Claude Code:** `claude mcp add --transport http ui-polish https://uipolish.com/mcp`
- **Cursor** (`.cursor/mcp.json`): `{ "mcpServers": { "ui-polish": { "url": "https://uipolish.com/mcp" } } }`
- **Antigravity** (`mcp_config.json`): `{ "mcpServers": { "ui-polish": { "serverUrl": "https://uipolish.com/mcp" } } }`
- **Codex:** `codex mcp add ui-polish --url https://uipolish.com/mcp`

**Without MCP:** read the [polish guide](https://uipolish.com/docs/polish)
(`/docs/polish.md`), the full rules at `/rules.md`, or install the agent skill:

```sh
mkdir -p .claude/skills/ui-polish && curl -fsSL https://uipolish.com/skill.md -o .claude/skills/ui-polish/SKILL.md
```

## MCP tools

Remote MCP server at `https://uipolish.com/mcp` (Streamable HTTP, JSON-RPC 2.0).

| Tool | What it does |
|---|---|
| `polish(scope?, paths?, framework?, surface?, focus?)` | Ordered 12-step frontend craft sweep; AI interface checks included only when `surface: "ai-app"` |
| `get_rules(topic?)` | One craft rules file (`foundations`, `spacing`, `typography`, `surfaces`, `states`, `accessibility`, `motion`, `copy`, `antipatterns`, `checklist`), or checklist + topic list |

## Principles

Ten universal craft principles behind UI Polish. None of them impose a specific
brand, palette, typeface, or corner style — they elevate whatever design system
your project already uses.

1. Preserve the brand, unify the system.
2. Leave fast, arrive slower.
3. Motion only with purpose.
4. Busy waits 300ms before it shows.
5. Every async action has four states.
6. Focus is for keyboards.
7. Nothing shifts.
8. One consistent scale.
9. Native and accessible first.
10. Reduced motion keeps the meaning.

The details behind each: [foundation/opinions.md](foundation/opinions.md).

## For agents without MCP

- `GET /api/rules`, `/api/rules/{topic}`: read-only JSON API described by `/openapi.json`.
- Markdown twins: send `Accept: text/markdown` or add `.md` to any page path (`/docs/polish.md`, `/rules.md`, `/skill.md`).
- `/llms.txt` and `/llms-full.txt`: concise index and full reference.

## Develop

```sh
npm install
npm run dev            # site and MCP server at /mcp
npm run build
npm test               # runs against the production build
```

## License

MIT. See [LICENSE](LICENSE). Site UI uses [Overused Grotesk](https://github.com/RandomMaerks/Overused-Grotesk),
Public Sans, and JetBrains Mono (SIL Open Font License 1.1).
