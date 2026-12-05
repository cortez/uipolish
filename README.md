# UI Polish

Polish any frontend from your coding agent. Connect Claude Code, Cursor, Antigravity, Codex
or any MCP client to run an ordered design polish pass over marketing sites,
dashboards, SaaS, e-commerce, mobile web, internal tools and AI apps.

The polish pass and design rules are framework-agnostic (React, Next.js, Vue,
Svelte, plain HTML/CSS, Tailwind). Optional React components are available when
you want ready building blocks.

[Site](https://uipolish.com) · [Polish guide](https://uipolish.com/docs/polish) · [Design rules](foundation/rules)

## Connect

**Claude Code**

```sh
claude mcp add --transport http ui-polish https://uipolish.com/mcp
```

**Cursor** (`.cursor/mcp.json`)

```json
{ "mcpServers": { "ui-polish": { "url": "https://uipolish.com/mcp" } } }
```

**Antigravity** (`mcp_config.json`)

```json
{ "mcpServers": { "ui-polish": { "serverUrl": "https://uipolish.com/mcp" } } }
```

**Codex**

```sh
codex mcp add ui-polish --url https://uipolish.com/mcp
```

**Any MCP client**: `https://uipolish.com/mcp`

Once connected, ask your agent to polish your frontend. It calls `polish`, loads
the relevant `get_rules` docs as it goes, fixes issues in your existing stack
and conventions, and returns a concise report.

**Without MCP:** read the [polish guide](https://uipolish.com/docs/polish)
(`/docs/polish.md`), the full rules at `/rules.md`, or install the agent skill
from [skills/ui-polish](skills/ui-polish/SKILL.md):

```sh
mkdir -p .claude/skills/ui-polish && curl -fsSL https://uipolish.com/skill.md -o .claude/skills/ui-polish/SKILL.md
```

## MCP tools

Remote MCP server at `https://uipolish.com/mcp` (Streamable HTTP, JSON-RPC 2.0).

| Tool | What it does |
|---|---|
| `polish(scope?, paths?, framework?, surface?, focus?)` | Ordered design polish pass over any frontend; AI interface checks included only when `surface: "ai-app"` |
| `get_rules(topic?)` | One rules file (`foundations`, `typography`, `spacing`, `surfaces`, `states`, `motion`, `antipatterns`, `tokens`, `checklist`, `tailwind`, `shadcn`), or tokens + checklist + topic list |
| `list_components()` | Optional React components with summaries and versions |
| `get_component(name, stack?, tailwind?)` | React component code, CSS module, guide, dependencies and packages to install |

## Opinions

Ten decisions behind the design rules and components. Each is a token or a
rule, so changing one value changes everything built on it.

1. Leave fast, arrive slower.
2. Springs only where something moves.
3. Busy waits 300ms before it shows.
4. Every async action has four states.
5. One line for every edge.
6. Focus is for keyboards.
7. Nothing shifts.
8. One shape per job.
9. Native and accessible first.
10. Reduced motion keeps the meaning.

The values behind each: [foundation/opinions.md](foundation/opinions.md).

## What's in it

**Foundation**

- `foundation/rules/`: concrete, framework-agnostic rules for foundations,
  typography, spacing, surfaces, states, motion and anti-patterns.
- `foundation/tokens.css`: the `--ui-*` CSS custom property roles (space,
  radius, control heights, durations, easings, color, focus ring, elevation).
- `foundation/checklist.md`: yes/no checks to run before calling UI done.

**Optional React components**

One folder per component in `registry/`: the React component, its CSS module
(tokens only), and a `guide.md` covering states, motion and accessibility.
Grouped into General, Forms, Overlays, Feedback, Navigation, Data and AI interfaces.

Interactive components use [Base UI](https://base-ui.com) (`@base-ui/react`)
for focus, keyboard, ARIA, positioning and dismissal. Install any component via
MCP (`get_component`) or the shadcn CLI:

```sh
npx shadcn@latest add https://uipolish.com/r/dialog.json
```

In a Tailwind CSS v4 project, pass `tailwind: true` to `get_component` (or use
the shadcn CLI) so CSS modules are wrapped in `@layer components`.

## For agents without MCP

- `GET /api/rules`, `/api/rules/{topic}`, `/api/components`,
  `/api/components/{name}`: read-only JSON API described by `/openapi.json`.
- Markdown twins: send `Accept: text/markdown` or add `.md` to any page path
  (`/docs/polish.md`, `/docs/button.md`, `/rules.md`, `/skill.md`).
- `/llms.txt` and `/llms-full.txt`: concise index and full reference.

## Develop

```sh
npm install
npm run dev            # site and MCP server at /mcp
npm run build
npm test               # runs against the production build
```

Try the MCP endpoint:

```sh
curl -s localhost:3000/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"polish","arguments":{}}}'
```

## Repo layout

```
foundation/   opinions, rules, tokens, checklist, the skill template
registry/     one folder per React component: .tsx, .module.css, guide.md, meta.json
skills/       agent skill built from foundation/ and polish pass (npm run skill)
scripts/      build-time content bundler and skill generator
src/app/      site, docs, MCP route, REST API, shadcn registry, Markdown twins
src/lib/      polish pass, content loader, MCP tools, API, SEO and llms.txt
src/proxy.ts  Markdown content negotiation and legacy redirects
tests/        node:test suites against a production build
```

## Contributing

Issues and pull requests are welcome at
[github.com/cortez/uipolish](https://github.com/cortez/uipolish). See
[CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

## License

MIT. See [LICENSE](LICENSE). Site UI uses Overused Grotesk for headings and
DM Sans for all other text (both SIL Open Font License 1.1).
