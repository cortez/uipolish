# UI Polish

**Polish any frontend from your coding agent without touching your brand.**

[![Install MCP in Cursor](https://img.shields.io/badge/Cursor-Install_MCP-111111?style=flat-square&logo=cursor&logoColor=white)](https://cursor.com/en/install-mcp?name=uipolish&config=eyJ1cmwiOiJodHRwczovL3VpcG9saXNoLmNvbS9tY3AifQ%3D%3D)
[![Install MCP in VS Code](https://img.shields.io/badge/VS_Code-Install_MCP-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522uipolish%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fuipolish.com%252Fmcp%2522%257D)
[![Website](https://img.shields.io/badge/Site-uipolish.com-111111?style=flat-square)](https://uipolish.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-555555?style=flat-square)](LICENSE)

Coding agents ship features fast, then leave behind competing primary CTAs, flat undifferentiated text contrast, wrong form controls, duplicated ad-hoc buttons, pinched nested border-radii (`rounded-xl` inside `rounded-xl p-3`), lopsided 3-sided `<kbd>`/chip paddings, load and post-click CLS jumps, flat snapping tabs and disclosures, `ease-in` or `:hover`-only transitions, unlabeled inputs, missing `:focus-visible` rings, popovers scaling from `center` or `scale(0)`, sticky mobile `:hover` states, and broken dark-mode contrast. Most UI skills try to fix this by overwriting your product with generic templates.

**UI Polish** works strictly inside your existing stack, tokens, palette, fonts, and component library. Run it once to clarify visual hierarchy and UX flows, upgrade canonical shared primitives first, align concentric micro-geometry and CLS to zero across every screen, add lightweight fail-safe component motion, stress-test against worst-case edge-case fixtures, and verify every view with a two-pass review gate.

[uipolish.com](https://uipolish.com) · [12-Step Polish Guide](https://uipolish.com/docs/polish) · [Agent Skill](skills/uipolish/SKILL.md) · [Craft Rules](foundation/rules) · [Pre-ship Checklist](foundation/checklist.md)

---

## Quickstart (pick one)

### 1. Install the Agent Skill (1 command, 35+ coding agents)

Works across **Claude Code, Cursor, Antigravity, Codex, Windsurf, GitHub Copilot, Gemini CLI, Cline, Roo Code, Amp, OpenCode**, and any Agent Skills client:

```sh
npx skills add cortez/uipolish
```

*(Domain discovery works too: `npx skills add https://uipolish.com` — or run `npx github:cortez/uipolish init` to write `.mcp.json` and `.agents/skills/uipolish` directly into your repo with zero extra packages.)*

### 2. Connect the Remote MCP Server (`https://uipolish.com/mcp`)

Zero local process to run. Streamable HTTP MCP server with single-call rule bundling, surgical slash prompts, and `@`-mentionable rule resources:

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
- **Offline / Air-gapped `stdio` MCP:**
  ```sh
  npx github:cortez/uipolish mcp
  ```

### 3. Run the instant 40-rule static scanner (zero setup, `<100ms`)

Discover your project's stack, shared primitives, and routes and scan any frontend repo or PR diff for 40 deterministic UI/UX bugs (pinched nested border-radii, lopsided 3-sided `<kbd>`/button insets, non-square icon buttons, nested modals, decorative colored left accent stripes, unlabeled `<input>` fields, fake `role="button"` elements missing keyboard handlers, nested interactives, icon buttons missing `aria-label`, form buttons missing `type="button"`, blocked `onPaste`, `ease-in` UI transitions, `:hover`-only transitions, ungated hover transforms, unreduced `scroll-smooth`, heavy backdrop blurs, `body { user-select: none }`, off-scale spacing/radius literals, uncontrolled `<textarea>` resize, `100vh`/`100vw`, image/border/selection-font-weight CLS shifts, `transition: all`, missing `:focus-visible`, clickable `<div>`s, `<a href="#">`, positive `tabIndex`, missing `alt`, small mobile inputs, vague button labels, leftover `Lorem ipsum`, `z-index` sprawl). Supports inline `// uipolish-ignore` suppressions:

```sh
npx github:cortez/uipolish
npx github:cortez/uipolish --summary
npx github:cortez/uipolish --diff main --markdown --fail-on high
npx github:cortez/uipolish --diff main --prompt   # prints stack + route ledger + pasteable single-run fix prompt
```

### 4. Zero-install prompt (paste straight into any chat)

No setup needed — click **Copy for agent** on [uipolish.com](https://uipolish.com) or paste directly:

```text
Use https://uipolish.com/mcp if connected (call `polish` and batch `audit_code`), or read https://uipolish.com/skill.md, and run a complete, end-to-end UI Polish pass across this entire frontend in one go while keeping our brand and design system intact.
```

---

## Before & after examples

UI Polish fixes concrete UI and UX defects directly inside your existing stack and tokens:

| Defect | Before | After |
|---|---|---|
| **AI-slop clutter, badges & UX** | Colored left borders, green badge on every row, 5 helper sublabels, tiny `"View"` links | Minimal edges, badges reserved for exceptions, single clean labels, full-row click targets (`›`), 1 primary filled CTA |
| **Competing CTAs, table & control UX** | 3 solid primary buttons, 2-option `<select>`, left-aligned `$` columns, nested modals | 1 primary CTA + secondary/ghost siblings, 1-click segmented control, right-aligned `tabular-nums` columns, inline pickers |
| **Pinched nested corners & 3-sided insets** | `<div className="rounded-xl p-2"><div className="rounded-xl">` and `h-9 px-3` holding `h-6` `<kbd>` | Concentric `rounded-2xl p-2` (`16px − 8px`) → `rounded-lg` (`8px`), plus `pe-1.5` (`6px`) matching top/bottom `(36 − 24) / 2` clearance |
| **Load & interaction CLS** | `<button>{loading ? <Spinner /> : "Save"}</button>`, mismatched card-grid skeleton, `hover:border-2` | `1 / 1` grid-stacked button labels (`300ms` delay, `400ms` hold), one layout-matched skeleton, floating modal autocompletes |
| **Flat or glitchy tab/disclosure UI** | Snapping tabs, two flipping chevron SVGs, `(0, 0)` pill fly-in on mount | Fail-safe `clip-path` / `ResizeObserver` sliding pill (`data-ready` zero-flash mount) & `grid-template-rows: 0fr → 1fr` |
| **Sluggish or broken motion** | `transition: all 0.4s ease-in`, `:hover`-only transitions, `scale(0)` center popovers | Base-selector custom `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`), `transform-origin` trigger anchor (`scale(0.96)`), `0ms` keyboard & context-menu opens |
| **Semantics & accessibility traps** | `<div onClick={open}>`, `<input placeholder="Email" />`, `<button><XIcon /></button>`, nested `<a href><button>` | Labeled `<input>`, `1:1` `<button type="button" aria-label="Close">`, stretched `::after` card links, `:focus-visible` (`≥ 3:1`) |

---

## Prompts to try

Once installed (or pasted), ask your agent:

- **Complete single-run UI & UX sweep (`/polish`):**
  > `Run UI Polish on this project. Keep our existing design system and brand.`
- **Pre-PR branch sweep (`/polish-diff` or `/review-diff`):**
  > `Run /polish-diff against main so only the UI files I changed in this branch get polished.`
- **Single component deep polish (`/polish-component`):**
  > `Run /polish-component on src/components/CommandMenu.tsx — check concentric geometry, 3-sided insets, keyboard nav, and worst-case stress data.`
- **Motion & micro-interactions pass (`/polish-motion`):**
  > `Run /polish-motion across tabs, disclosures, popovers, and drawers — obey the Zero-Broken-Motion Contract.`
- **Adversarial stress test (`/stress-test`):**
  > `Run /stress-test on /members — test long compound/RTL/emoji names, 60-char emails, 0/1/1M counts, 320px width, 200% zoom, and rapid click interruption.`
- **Read-only PR / design review (`/review` or `mode: "review"`):**
  > `Run a read-only UI Polish review on the files changed in this branch and give me a severity-ranked Before/After table.`
- **AI chat, streaming & agent UIs (`/polish-ai-app` or `surface: "ai-app"`):**
  > `Run UI Polish on our chat workspace with surface "ai-app" — check streaming layout stability, tool steps, and composer states.`

---

## What the 12-step polish pass fixes

Works in any frontend stack (**React, Next.js, Vue, Svelte, Astro, Remix, Solid, Angular, Tailwind CSS, CSS Modules, plain HTML/CSS**):

| # | Step | What it catches & fixes | Rules |
|---|---|---|---|
| 1 | **Inventory** | Runs baseline static scan, builds a full route & component ledger (never grep-and-bail), maps tokens/themes, sets `scrollbar-gutter`, dual `theme-color` & `overflow-x: clip` | [foundations](foundation/rules/foundations.md) |
| 2 | **Consolidate primitives** | Upgrades canonical shared primitives first, strips non-brand AI decoration (glows, pulsing dots, sparkle/emoji icons, KPI clutter), collapses double containers & enforces 1 primary CTA | [foundations](foundation/rules/foundations.md), [surfaces](foundation/rules/surfaces.md) |
| 3 | **Layout, radii & tables** | Concentric nested radii (`inner = outer − inset`), equal 3-sided `<kbd>`/chip insets, proximity, full-row click targets (`›`), right-aligned numeric columns & non-nested bounded modals | [spacing](foundation/rules/spacing.md), [surfaces](foundation/rules/surfaces.md) |
| 4 | **Typography** | Tightens heading leading (`1.1–1.25`) without clipping diacritics, untracks body `< 20px`, reserves monospace strictly for code/IDs, `text-wrap: balance`/`pretty`, `65ch` & `tabular-nums` | [typography](foundation/rules/typography.md) |
| 5 | **Color & hierarchy** | Enforces 3-tier text contrast hierarchy & WCAG AA in every theme, exception-only badges, removes colored left stripes, dark-mode lightness elevation & `1px` neutral image outlines | [surfaces](foundation/rules/surfaces.md) |
| 6 | **States, UX & zero CLS** | Eliminates load/hydration/post-click CLS with one layout-matched skeleton, right control choices, `"Show more"` caps, clearable search, URL state sync, Back wayfinding & 4 async states | [states](foundation/rules/states.md), [details](foundation/rules/details.md) |
| 7 | **Accessibility & keyboard** | Native `<button>`/`<a>`, labeled `<input>`s, zero nested interactives, `:focus-visible` (`≥ 3:1`), modal `inert` focus traps, roving Arrow-key nav, gesture parity & `role="status"` | [accessibility](foundation/rules/accessibility.md), [antipatterns](foundation/rules/antipatterns.md) |
| 8 | **Motion** | Zero-Broken-Motion upgrades: strict easing tree, sliding tab/segmented pills, `grid-template-rows` disclosures, origin-aware popovers, drawer & toast physics, `0ms` keyboard & context menus | [motion](foundation/rules/motion.md), [details](foundation/rules/details.md) |
| 9 | **Responsive & touch** | Zero horizontal scroll down to `320–375px`, no `100vw`, `100svh`/`100dvh`, `viewport-fit=cover` + `env(safe-area-inset-*)`, `≥ 40×40px` targets, `≥ 16px` mobile inputs, `@media (hover: hover)` | [spacing](foundation/rules/spacing.md), [antipatterns](foundation/rules/antipatterns.md) |
| 10 | **Copy & microcopy** | Deletes redundant helper sublabels & slogans, uses one plain literal term per concept, specific verb+noun flow continuity, cause+fix errors, `Intl` counts/dates & real punctuation | [copy](foundation/rules/copy.md), [states](foundation/rules/states.md) |
| 11 | **Second-pass review** | Adversarial "critique, then delete more" audit + zombie plumbing cleanup, batch `audit_code({ files })` to zero findings, 5×/sec motion interruption & worst-case stress-test matrix | [surfaces](foundation/rules/surfaces.md), [antipatterns](foundation/rules/antipatterns.md), [checklist](foundation/checklist.md) |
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
5. Every async action and flow has a complete path.
6. Focus is for keyboards.
7. Nothing shifts.
8. One consistent scale.
9. Native and accessible first.
10. Reduced motion keeps the meaning.

Full details: [foundation/opinions.md](foundation/opinions.md).

---

## MCP tools, prompts & endpoints

Remote MCP server at `https://uipolish.com/mcp` (Streamable HTTP, JSON-RPC 2.0) — or offline stdio via `npx github:cortez/uipolish mcp`:

| Tool | What it does |
|---|---|
| `polish(scope?, paths?, framework?, surface?, focus?, mode?, includeRules?)` | Complete single-run 12-step UI & UX craft sweep (`mode: "fix"`, default) or read-only severity-ranked audit (`mode: "review"`); active rule guides bundle automatically in one call (`includeRules: false` to omit); AI checks included when `surface: "ai-app"` |
| `get_rules(topic?, topics?)` | Load one or multiple craft rule files in a single call (`foundations`, `spacing`, `typography`, `surfaces`, `states`, `accessibility`, `motion`, `copy`, `antipatterns`, `details`, `checklist`, `polish`, `all`) |
| `audit_code(code?, filename?, files?)` | Fast, deterministic 40-rule static UI/UX scan of one file (`code`) or up to 25 files in a single batch (`files: [{ filename, code }]`) across CSS/HTML/JSX/TSX/Vue/Svelte/Astro |

- **Built-in MCP slash prompts (`prompts/list`):** `/polish`, `/review`, `/polish-ai-app`, `/polish-diff`, `/review-diff`, `/polish-component`, `/polish-motion`, `/stress-test`.
- **Built-in MCP `@` resources (`resources/list`):** `uipolish://polish` and `uipolish://rules/{topic}` (offline `stdio` MCP via `npx github:cortez/uipolish mcp` also exposes `scan_project(paths?, diffBase?)` for direct local disk discovery and scanning).
- **HTTP, Discovery & Markdown endpoints (for agents without MCP):**
  - `https://uipolish.com/skill.md` and `https://uipolish.com/rules.md` (`/rules/{topic}.md` for single topics; `Accept: text/markdown` supported on pages).
  - `https://uipolish.com/.well-known/agent-skills/index.json` (Agent Skills Discovery v0.2.0) and `https://uipolish.com/.well-known/mcp.json`.
  - `GET /api/rules` and `GET /api/rules/{topic}` (`/api/rules/polish?mode=review&includeRules=true&framework=...&surface=...&focus=...&scope=...&paths=...`), described by `https://uipolish.com/openapi.json`.
  - `https://uipolish.com/llms.txt` and `https://uipolish.com/llms-full.txt`.

---

## Develop

```sh
npm install
npm run dev            # site and MCP server at http://localhost:3000/mcp
npm run skill          # regenerate skills/uipolish from foundation/
npm run build
npm test               # runs integration, scanner, consistency and skill tests
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) for architecture and token rules.

If UI Polish helps your coding agent ship cleaner interfaces, **star this repo** so more builders find it.

## License

MIT. See [LICENSE](LICENSE).
