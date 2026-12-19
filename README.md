# UI Polish

**Polish any frontend from your coding agent without touching your brand.**

[![Install MCP in Cursor](https://img.shields.io/badge/Cursor-Install_MCP-111111?style=flat-square&logo=cursor&logoColor=white)](https://cursor.com/en/install-mcp?name=uipolish&config=eyJ1cmwiOiJodHRwczovL3VpcG9saXNoLmNvbS9tY3AifQ%3D%3D)
[![Install MCP in VS Code](https://img.shields.io/badge/VS_Code-Install_MCP-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522uipolish%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fuipolish.com%252Fmcp%2522%257D)
[![Website](https://img.shields.io/badge/Site-uipolish.com-111111?style=flat-square)](https://uipolish.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-555555?style=flat-square)](LICENSE)

Coding agents ship features fast, then leave behind duplicated ad-hoc buttons, off-scale gaps, loose heading line-heights, missing `:focus-visible` rings, buttons that jump width while loading, popovers scaling from `center`, sticky mobile `:hover` states, and broken dark-mode contrast. Most UI skills try to fix this by overwriting your product with generic templates.

**UI Polish** works strictly inside your existing stack, tokens, palette, fonts, and component library. It consolidates duplicated primitives into your own canonical components and runs an ordered 12-step frontend craft sweep (or read-only PR audit).

[uipolish.com](https://uipolish.com) · [12-Step Polish Guide](https://uipolish.com/docs/polish) · [Agent Skill](skills/uipolish/SKILL.md) · [Craft Rules](foundation/rules) · [Pre-ship Checklist](foundation/checklist.md)

---

## Quickstart (pick one)

### 1. Install the Agent Skill (1 command, 35+ coding agents)

Works across **Claude Code, Cursor, Antigravity, Codex, Windsurf, GitHub Copilot, Cline, Roo Code, Amp, OpenCode**, and any Agent Skills client:

```sh
npx skills add cortez/uipolish
```

*(Domain discovery works too: `npx skills add https://uipolish.com`)*

### 2. Connect the Remote MCP Server (`https://uipolish.com/mcp`)

Zero local process to run. Streamable HTTP MCP server with tools, slash prompts, and `@`-mentionable rule resources:

- **Cursor:** Click **[Install MCP in Cursor](https://cursor.com/en/install-mcp?name=uipolish&config=eyJ1cmwiOiJodHRwczovL3VpcG9saXNoLmNvbS9tY3AifQ%3D%3D)** above, or add to `.cursor/mcp.json`:
  ```json
  { "mcpServers": { "uipolish": { "url": "https://uipolish.com/mcp" } } }
  ```
- **Claude Code (MCP):**
  ```sh
  claude mcp add --transport http uipolish https://uipolish.com/mcp
  ```
- **Claude Code (Full Plugin: Skill + MCP together):**
  ```text
  /plugin marketplace add cortez/uipolish
  /plugin install uipolish@uipolish
  ```
- **Antigravity** (`mcp_config.json`, or `agy plugin install https://github.com/cortez/uipolish`):
  ```json
  { "mcpServers": { "uipolish": { "serverUrl": "https://uipolish.com/mcp" } } }
  ```
- **Codex:**
  ```sh
  codex mcp add uipolish --url https://uipolish.com/mcp
  ```
- **Gemini CLI:**
  ```sh
  gemini extensions install https://github.com/cortez/uipolish
  ```
- **VS Code / Windsurf / Zed / `.mcp.json`:** Click **[Install MCP in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522uipolish%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fuipolish.com%252Fmcp%2522%257D)** or point any Streamable HTTP MCP client at `https://uipolish.com/mcp`.

### 3. Run the instant static scanner (zero setup, `<100ms`)

Scan any frontend repo or just your current PR diff for deterministic craft bugs (`100vh`, `transition: all`, missing `:focus-visible`, clickable `<div>`s, layout transitions, positive `tabIndex`, missing `alt`, small mobile inputs, vague button labels, `z-index` sprawl):

```sh
npx github:cortez/uipolish
npx github:cortez/uipolish --diff main --markdown --fail-on high
```

### 4. Zero-install prompt (paste straight into any chat)

No setup needed. Works in any coding agent immediately:

```text
Use https://uipolish.com/mcp if connected, or read https://uipolish.com/skill.md, and run a UI Polish pass on this project. Keep our design system and brand.
```

---

## Before & after examples

UI Polish fixes concrete craft defects directly inside your existing stack and tokens:

| Defect | Before | After |
|---|---|---|
| **Loading button jumps width** | `<button>{loading ? <Spinner /> : "Save"}</button>` | Stack label & spinner in one `grid-area: 1 / 1` cell (`visibility: hidden`), plus `300ms` busy delay |
| **Mobile viewport clipping** | `min-height: 100vh;` | `min-height: 100dvh;` + `env(safe-area-inset-bottom)` on fixed chrome |
| **Keyboard-hostile clickable div** | `<div onClick={open}>Settings</div>` | `<button type="button" onClick={open}>Settings</button>` with `:focus-visible` ring (`≥ 3:1`) |
| **Popover scales from center** | `transform: scale(0);` | `transform-origin: top right; transform: scale(0.96); opacity: 0;` |
| **Layout-thrashing transition** | `transition: all 0.3s ease;` | `transition: transform 160ms ease-out, opacity 160ms ease-out;` |
| **Vague confirmation dialog** | `<button>OK</button>` | `<button>Delete API key</button>` with safe default focus on Cancel |

---

## Prompts to try

Once installed (or pasted), ask your agent:

- **Pre-PR branch sweep (`/polish-diff` or `/review-diff`):**
  > `Run /polish-diff against main so only the UI files I changed in this branch get polished.`
- **Full frontend sweep:**
  > `Run UI Polish on this project. Keep our existing design system and brand.`
- **Focus on one route or flow:**
  > `Run UI Polish on /settings and src/components/billing — focus on states, accessibility, and mobile.`
- **Read-only PR / design review (`mode: "review"`):**
  > `Run a read-only UI Polish review on the files changed in this branch and give me a severity-ranked Before/After table.`
- **AI chat, streaming & agent UIs (`surface: "ai-app"`):**
  > `Run UI Polish on our chat workspace with surface "ai-app" — check streaming layout stability, tool steps, and composer states.`

---

## What the 12-step polish pass fixes

Works in any frontend stack (**React, Next.js, Vue, Svelte, Astro, Remix, Solid, Angular, Tailwind CSS, CSS Modules, plain HTML/CSS**):

| # | Step | What it catches & fixes | Rules |
|---|---|---|---|
| 1 | **Inventory** | Maps routes, tokens, component library, themes, and global CSS hygiene (`scrollbar-gutter`, `color-scheme`, smoothing) | [foundations](foundation/rules/foundations.md) |
| 2 | **Consolidate primitives** | Unifies scattered one-off buttons, inputs, modals, and literal colors/radii into your own canonical components | [foundations](foundation/rules/foundations.md), [surfaces](foundation/rules/surfaces.md) |
| 3 | **Layout & spacing** | Snaps off-scale gaps (`13px`, `28px`) to 4px/8px rhythm, enforces inner ≤ ½ outer grouping, aligns shared edges & optical icon insets | [spacing](foundation/rules/spacing.md) |
| 4 | **Typography** | Tightens heading leading (`1.1–1.25`), untracks body text `< 20px`, sets `text-wrap: balance`/`pretty`, `65ch` measure, `tabular-nums` | [typography](foundation/rules/typography.md) |
| 5 | **Color & dark mode** | Enforces WCAG AA contrast in every theme, dark-mode lightness elevation (no dark drop shadows), crisp `1px` neutral image outlines | [surfaces](foundation/rules/surfaces.md) |
| 6 | **States & zero CLS** | 300ms busy delay, CSS grid `1 / 1` width-locked busy buttons, `TextMorph` label/counter swaps, 3-part empty states, blur/submit validation that keeps user input | [states](foundation/rules/states.md), [details](foundation/rules/details.md) |
| 7 | **Accessibility & keyboard** | Native `<button>`/`<a>`, zero nested interactives, `:focus-visible` (`≥ 3:1`), modal `inert` focus traps, roving Arrow-key nav, `role="status"` | [accessibility](foundation/rules/accessibility.md), [antipatterns](foundation/rules/antipatterns.md) |
| 8 | **Motion** | Instant keyboard actions, interruptible CSS transitions, `::before` press-layer scaling, CSS `linear()` springs, origin-aware popovers, tooltip warmup, reduced motion | [motion](foundation/rules/motion.md), [details](foundation/rules/details.md) |
| 9 | **Responsive & touch** | Zero horizontal scroll at `375px`, `100dvh`, `env(safe-area-inset-*)`, `≥ 40×40px` touch targets, `≥ 16px` mobile inputs, `@media (hover: hover)` | [spacing](foundation/rules/spacing.md), [antipatterns](foundation/rules/antipatterns.md) |
| 10 | **Copy & microcopy** | Specific verb+noun labels (`Delete project`, not `OK`), cause+fix errors, singular/plural grammar, real typographic punctuation | [copy](foundation/rules/copy.md), [states](foundation/rules/states.md) |
| 11 | **Consistency & stress test** | Concentric nested radii (`inner = outer - padding`), unified icon stroke weights, strips affordance lies, tests worst-case strings & counts | [antipatterns](foundation/rules/antipatterns.md), [checklist](foundation/checklist.md) |
| 12 | **Report** | Runs project checks (typecheck, lint, build) and returns a concise, scannable summary | [checklist](foundation/checklist.md) |

---

## Principles

Ten universal craft principles behind UI Polish. None of them impose a specific
brand, palette, typeface, or corner style. They elevate whatever design system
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

Full details: [foundation/opinions.md](foundation/opinions.md).

---

## MCP tools, prompts & endpoints

Remote MCP server at `https://uipolish.com/mcp` (Streamable HTTP, JSON-RPC 2.0):

| Tool | What it does |
|---|---|
| `polish(scope?, paths?, framework?, surface?, focus?, mode?)` | Ordered 12-step frontend craft sweep (`mode: "fix"`, default) or read-only severity-ranked audit (`mode: "review"`); AI interface checks included when `surface: "ai-app"` |
| `get_rules(topic?, topics?)` | Load one or multiple craft rule files in a single call (`foundations`, `spacing`, `typography`, `surfaces`, `states`, `accessibility`, `motion`, `copy`, `antipatterns`, `details`, `checklist`, `polish`, `all`) |
| `audit_code(code, filename?)` | Fast, deterministic static scan of any CSS/HTML/JSX/TSX/Vue/Svelte/Astro snippet for high-signal craft bugs with line numbers and exact fixes |

- **Built-in MCP slash prompts (`prompts/list`):** `/polish`, `/review`, `/polish-ai-app`, `/polish-diff`, `/review-diff`.
- **Built-in MCP `@` resources (`resources/list`):** `uipolish://polish` and `uipolish://rules/{topic}`.
- **HTTP, Discovery & Markdown endpoints (for agents without MCP):**
  - `https://uipolish.com/skill.md` and `https://uipolish.com/rules.md` (`/rules/{topic}.md` for single topics; `Accept: text/markdown` supported on pages).
  - `https://uipolish.com/.well-known/agent-skills/index.json` (Agent Skills Discovery v0.2.0) and `https://uipolish.com/.well-known/mcp.json`.
  - `GET /api/rules` and `GET /api/rules/{topic}` (`/api/rules/polish?mode=review&framework=...&surface=...&focus=...&scope=...`), described by `https://uipolish.com/openapi.json`.
  - `https://uipolish.com/llms.txt` and `https://uipolish.com/llms-full.txt`.

---

## Develop

```sh
npm install
npm run dev            # site and MCP server at http://localhost:3000/mcp
npm run skill          # regenerate skills/uipolish from foundation/
npm run build
npm test               # runs integration, consistency and skill tests
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) for architecture and token rules.

If UI Polish helps your coding agent ship cleaner interfaces, **star this repo** so more builders find it.

## License

MIT. See [LICENSE](LICENSE). Site UI uses Google Sans Flex (SIL Open Font License 1.1).
