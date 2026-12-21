# UI Polish

**Polish any frontend from your coding agent without touching your brand.**

[![Install MCP in Cursor](https://img.shields.io/badge/Cursor-Install_MCP-111111?style=flat-square&logo=cursor&logoColor=white)](https://cursor.com/en/install-mcp?name=uipolish&config=eyJ1cmwiOiJodHRwczovL3VpcG9saXNoLmNvbS9tY3AifQ%3D%3D)
[![Install MCP in VS Code](https://img.shields.io/badge/VS_Code-Install_MCP-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522uipolish%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fuipolish.com%252Fmcp%2522%257D)
[![Website](https://img.shields.io/badge/Site-uipolish.com-111111?style=flat-square)](https://uipolish.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-555555?style=flat-square)](LICENSE)

Coding agents ship features fast, then leave behind duplicated ad-hoc buttons, pinched nested border-radii (`rounded-xl` inside `rounded-xl p-3`), lopsided input/chip paddings, load and post-click CLS jumps, flat snapping tabs and disclosures, missing `:focus-visible` rings, popovers scaling from `center`, sticky mobile `:hover` states, and broken dark-mode contrast. Most UI skills try to fix this by overwriting your product with generic templates.

**UI Polish** works strictly inside your existing stack, tokens, palette, fonts, and component library. It builds a complete component ledger, consolidates duplicated primitives into your own canonical components, aligns micro-geometry and CLS to zero, adds lightweight fail-safe component motion, and verifies every view with a two-pass review gate.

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

Scan any frontend repo or just your current PR diff for deterministic craft bugs (pinched nested border-radii, off-scale spacing/radius literals, uncontrolled `<textarea>` resize, `100vh`/`100vw`, image/border/font-weight CLS shifts, `transition: all`, missing `:focus-visible`, clickable `<div>`s, layout transitions, positive `tabIndex`, missing `alt`, small mobile inputs, vague button labels, `z-index` sprawl):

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
| **Pinched nested corners & insets** | `<div className="rounded-xl p-2"><div className="rounded-xl">` | Concentric `rounded-2xl p-2` (`16px − 8px`) → `rounded-lg` (`8px`), plus equal 3-sided `<kbd>`/chip insets |
| **Load & interaction CLS** | `<button>{loading ? <Spinner /> : "Save"}</button>`, unsized `<img>`, `hover:border-2` | `1 / 1` grid-stacked button labels (`300ms` delay), intrinsic media/skeleton sizing, floating modal autocompletes |
| **Flat or glitchy tab/disclosure UI** | Snapping tabs, two flipping chevron SVGs, `(0, 0)` pill fly-in on mount | Fail-safe `clip-path` / `ResizeObserver` sliding pill (`data-ready` zero-flash mount) & `grid-template-rows: 0fr → 1fr` |
| **Mobile viewport & scrollbar shift** | `min-height: 100vh; width: 100vw;` | `100svh` (static) / `100dvh` (overlays), `width: 100%`, `scrollbar-gutter: stable` + `env(safe-area-inset-bottom)` |
| **Keyboard-hostile clickable div** | `<div onClick={open}>Settings</div>` | `<button type="button" onClick={open}>Settings</button>` with `:focus-visible` ring (`≥ 3:1`) |
| **Popover scales from center** | `transform: scale(0); transition: all 0.3s;` | `transform-origin: var(--transform-origin); transform: scale(0.96); opacity: 0;` + `pointer-events: none` on close |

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
| 1 | **Inventory** | Builds a full route & component ledger (never grep-and-bail), maps tokens/themes, sets `scrollbar-gutter` & CSS hygiene | [foundations](foundation/rules/foundations.md) |
| 2 | **Consolidate primitives** | Unifies one-off buttons, inputs, modals, and box-in-a-box double containers into your canonical components | [foundations](foundation/rules/foundations.md), [surfaces](foundation/rules/surfaces.md) |
| 3 | **Layout, radii & padding** | Concentric nested radii (`inner = outer − inset`), equal 3-sided `<kbd>`/chip insets, uniform card paddings, pixel-exact row heights & `resize-none` textareas | [spacing](foundation/rules/spacing.md), [surfaces](foundation/rules/surfaces.md) |
| 4 | **Typography** | Tightens heading leading (`1.1–1.25`), untracks body `< 20px`, sets `text-wrap: balance`/`pretty`, `65ch` measure, `tabular-nums` & matched font fallbacks | [typography](foundation/rules/typography.md) |
| 5 | **Color & dark mode** | Enforces WCAG AA contrast in every theme, dark-mode lightness elevation, unclipped card shadows, crisp `1px` neutral image outlines | [surfaces](foundation/rules/surfaces.md) |
| 6 | **States & zero CLS** | Eliminates load, hydration & post-click CLS (`1 / 1` grid-stacked buttons, line-height skeletons, `keepPreviousData`, floating modal autocompletes, 4 async states) | [states](foundation/rules/states.md), [details](foundation/rules/details.md) |
| 7 | **Accessibility & keyboard** | Native `<button>`/`<a>`, zero nested interactives, `:focus-visible` (`≥ 3:1`), modal `inert` focus traps, roving Arrow-key nav, `role="status"` | [accessibility](foundation/rules/accessibility.md), [antipatterns](foundation/rules/antipatterns.md) |
| 8 | **Motion** | Zero-Broken-Motion upgrades: fail-safe sliding tab/segmented pills, `grid-template-rows` disclosures + rotating chevrons, origin-aware popovers, `0ms` keyboard actions | [motion](foundation/rules/motion.md), [details](foundation/rules/details.md) |
| 9 | **Responsive & touch** | Zero horizontal scroll at `375px`, no `100vw`, `100svh`/`100dvh`, `env(safe-area-inset-*)`, `≥ 40×40px` touch targets, `≥ 16px` mobile inputs, `@media (hover: hover)` | [spacing](foundation/rules/spacing.md), [antipatterns](foundation/rules/antipatterns.md) |
| 10 | **Copy & microcopy** | Specific verb+noun labels (`Delete project`, not `OK`), cause+fix errors, singular/plural grammar, real typographic punctuation | [copy](foundation/rules/copy.md), [states](foundation/rules/states.md) |
| 11 | **Second-pass review** | Adversarial re-audit of every component in the ledger for missed micro-geometry, CLS, mid-flight motion interruption & worst-case strings | [surfaces](foundation/rules/surfaces.md), [antipatterns](foundation/rules/antipatterns.md), [checklist](foundation/checklist.md) |
| 12 | **Report** | Verifies live `1440px`/`375px` DOM & `layout-shift` observer (when runnable) plus typecheck/lint/tests/build, and returns a concise summary | [checklist](foundation/checklist.md) |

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
