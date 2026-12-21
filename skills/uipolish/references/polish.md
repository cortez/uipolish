# UI Polish pass

Run a thorough frontend craft sweep: inspect every route and component in scope, consolidate duplicated primitives, align concentric radii and paddings to the pixel, eliminate load and post-interaction CLS, elevate flat UI controls with lightweight fail-safe motion, verify with an adversarial second-pass review, and finish with a concise report—strictly inside the project's brand and design system.

## Target & ground rules
- **Scope:** whole app
- **Preserve the project's design system:** Keep the project's own brand colors, font families, corner-radius personality (sharp, rounded, or pill), borders/shadows, and component library. Fix craft defects and elevate existing primitives rather than imposing a rival aesthetic.
- **Read every component—never grep-and-bail:** Build a complete component/route ledger in step 1 and read the actual markup and styles of every view, modal, toolbar, card, and shared primitive in scope. Regex greps alone miss pinched nested radii, lopsided 3-sided insets, uneven paddings, control-height drift, double containers, and post-click CLS.
- **Consolidate natively & never ship broken motion:** Unify one-off controls and double containers into the project's canonical components without breaking public props or routing. Any added micro-animation (sliding tab pill, disclosure, popover, icon swap) must pass the Zero-Broken-Motion Contract: zero mount flash or `(0, 0)` fly-in, live `ResizeObserver` sync, smooth rapid-click interruption, legible mid-slide text contrast, zero CLS, and `prefers-reduced-motion` support.
- **Load all referenced rules (never skip `surfaces` or `details`):** Before auditing or editing, call `get_rules` with `topics: [...]` to load the rule files for the active steps (`foundations`, `spacing`, `surfaces`, `typography`, `states`, `accessibility`, `motion`, `details`, `copy`, `antipatterns`, `checklist`).
- **Mandatory two-pass review gate before reporting:** Never stop after your first batch of edits. In step 11, re-audit every route and component in your ledger with an adversarial `mode: "review"` eye (and inspect live rendered DOM at `1440px` + `375px` whenever a dev server or browser tool is available), fix every remaining `HIGH`, `MEDIUM`, and `LOW` detail you catch, and only then report.

Stack note: Detect the project's framework, component library, and styling system in step 1 and work natively inside it, preserving its visual identity.

## Ordered polish steps

### 1. Inventory (`inventory`)
Load rules: `get_rules("foundations")`

**Check:**
- Build an explicit file ledger of every route, page, modal/sheet, toolbar, card, and shared UI primitive in scope—read their actual markup and styles rather than relying on a few regex greps.
- Detect the framework, component library (shadcn/ui, Radix, Base UI, React Aria, Headless UI, MUI, or custom), styling system (CSS modules, Tailwind, CSS variables, styled system), existing tokens, and whether a local dev server or browser tool is available for live DOM inspection.
- Identify duplicated, hand-rolled, or one-off UI controls (buttons, inputs, selects, dialogs, menus, tabs, segmented controls, tables, toasts, tooltips, badges) and redundant box-in-a-box container wrappers.
- Check light/dark theme setup, pre-paint theme script (zero reload flash), and global CSS hygiene.

**Fix:**
- Record existing token names, spacing/radius scales, and control height tiers so every edit works natively inside the project's design system.
- Close global CSS hygiene gaps (`scrollbar-gutter: stable`, `-webkit-font-smoothing: antialiased`, `-webkit-tap-highlight-color: transparent` paired with `:active` feedback, `color-scheme`, and `min-width: 0` overflow guards).

### 2. Consolidate UI primitives (`consolidate`)
Load rules: `get_rules("foundations")`, `get_rules("surfaces")`

**Check:**
- Find duplicated implementations of the same primitive (ad-hoc buttons, mismatched select triggers, inconsistent cards, custom modals without focus traps, hand-rolled menus or tabs) across the ledger.
- Find box-in-a-box double containers (bordered card nested inside another bordered wrapper) and repeated literal colors, radii, border weights, shadows, and durations.

**Fix:**
- Consolidate duplicate or one-off controls into the project's own canonical shared components, standardizing shared control heights (`32px`, `36px`, `40px`, or `44px`) and `1 : 1` square/circle icon-only buttons (`width === height`).
- Collapse redundant double containers where a single surface or whitespace carries grouping, preserve the project's palette, fonts, and corner style, and delete dead duplicate styles left behind.

### 3. Layout, spacing and alignment (`layout`)
Load rules: `get_rules("spacing")`, `get_rules("surfaces")`

**Check:**
- Audit every nested rounded pair (card → inner panel/image, modal → callout, menu/popover → item, segmented track → active pill, input/pill → trailing button or `<kbd>`) for concentric math: `innerRadius = max(0px, outerRadius - inset)` when inset `<= 24px` (pill inside pill stays pill). Flag every matching parent/child radius (e.g. `rounded-xl` inside `rounded-xl p-3`).
- Check trailing/leading chips, `<kbd>` shortcuts, and action buttons inside inputs, search bars, and pills for equal 3-sided inset clearance: top, bottom, and outer-edge inline gap must match (`inlineInset = (outerHeight - innerHeight) / 2`, never `6px` top/bottom with `12px` trailing padding).
- Check container padding uniformity and scale rhythm: off-grid literals (`11px`, `13px`, `15px`, `17px`, `22px`), random padding drift across sibling cards/rows/modals (`p-3` vs `p-5` vs `px-4 py-6`), broken grouping ratios (inner gap must be `<=` half outer gap), and sibling margin leaks.
- Check pixel-exact height parity across buttons, inputs, selects, switches, and `1 : 1` icon triggers sharing a row/toolbar, shared outer column edges between headers/toolbars and content grids, equal stretched card heights in grid rows, optical icon padding, and raw `<textarea>` resize handles.

**Fix:**
- Align every nested corner pair to exact concentric math (`outerRadius = innerRadius + inset`, e.g. `16px` card + `8px` pad → `8px` inner; `14px` menu + `6px` pad → `8px` item; `12px` track + `4px` pad → `8px` pill), recalculating radii whenever padding changes.
- Match inline-end (or inline-start) padding on bars holding inner buttons, badges, or `<kbd>` hints to `(outerHeight - innerHeight) / 2` so all three outer gaps match visually.
- Snap off-scale paddings and gaps to the project's 4px/8px scale, standardize sibling card/modal/row paddings to one clean tier, replace per-child margins with parent `gap`, and set prose heading space before to `2–3×` space after.
- Equalize control heights in shared rows (`width === height` on icon-only buttons), stretch grid cards evenly, align headers/toolbars to content column edges, trim icon-side button inline padding by `2–4px`, and set `resize: none` (with auto-grow or clean vertical bounds) on styled `<textarea>` fields.

### 4. Typography (`typography`)
Load rules: `get_rules("typography")`

**Check:**
- Check for stray ad-hoc font sizes/weights, headings inheriting loose `1.5` body line-height, or single-line buttons/badges missing `line-height: 1`.
- Check `text-wrap: balance` on headings/short titles, `text-wrap: pretty` on body copy, and prose reading measure (`max-width: 65ch`).
- Check body text under `20px` for unnecessary `letter-spacing` (which disables ligatures and fights optical sizing) and raw `font-feature-settings` where CSS properties exist.
- Check counters, timers, prices, percentages, pagination ranges and table numbers for missing `font-variant-numeric: tabular-nums`, IDs/hashes for distinguishable glyphs, and webfonts for missing metric-matched fallbacks (`size-adjust` / `next/font`).
- Check where readable text (names, titles, filenames, chips) is prematurely truncated with `...`.

**Fix:**
- Tighten heading line-heights (`1.1–1.25`), set `line-height: 1` on single-line controls, consolidate stray type sizes/weights into the project's scale, remove tracking on body copy under `20px`, and cap prose measure around `60–68ch`.
- Add `text-wrap: balance` on headings, `text-wrap: pretty` on body copy, descender-clearing link underlines (`text-underline-offset`), metric-matched font fallbacks, and `font-variant-numeric: tabular-nums` on dynamic or aligned numbers.
- Let essential labels wrap cleanly; reserve single-line truncation for fixed-height cells and read-only tokens with full values reachable.

### 5. Color, contrast and theming (`color`)
Load rules: `get_rules("surfaces")`

**Check:**
- Verify body text meets WCAG AA contrast (`>= 4.5:1`) and large text, icons, input borders and focus rings meet `>= 3:1` in every theme the project ships.
- Check page-vs-surface separation, dark-mode physics (elevated surfaces step slightly lighter in dark mode with crisp borders, never muddy dark drop shadows), and parent `overflow: hidden` wrappers that slice off card shadows or rounded borders.
- Hunt for hardcoded `#fff`, `#000`, single-theme grays, washed-out low-opacity yellow hover fills, or screenshots/avatars whose light or dark edges bleed into matching backgrounds.
- Check accent and status color restraint: one primary accent for emphasis/selected states, semantic green/amber/red reserved strictly for status (never conveyed by color alone).

**Fix:**
- Replace hardcoded colors with semantic theme tokens, strip dark-mode drop shadows in favor of surface lightness steps, unclip sliced card shadows/borders, and ensure `color-scheme` and `::selection` match the active theme.
- Raise contrast on muted text, placeholders, status badges and control borders that fall below AA in either theme.
- Add a subtle `1px` pure-neutral inner outline (`oklch(0 0 0 / 0.08)` light, `oklch(1 0 0 / 0.1)` dark, `outline-offset: -1px`) on screenshots, thumbnails and avatars.

### 6. States (loading, empty, error, disabled) (`states`)
Load rules: `get_rules("states")`, `get_rules("details")`

**Check:**
- Audit load and hydration CLS: `<img>`, `<video>`, or inline `<svg>` missing intrinsic `width`/`height` or `aspect-ratio`; avatar `<img>` sized without sizing its wrapper; skeletons sized to `font-size` instead of full `line-height`; filter/sort refetches collapsing lists to a tiny spinner; or `if (!mounted) return null` client hydration pops.
- Audit post-interaction CLS: buttons resizing when swapping labels (`Save` → spinner, `Copy` → `Copied`), `1px → 2px` focus/active border jumps, active/hovered tabs or menu items shifting neighbors when bolded, conditionally revealed buttons (`Continue`), counts, or inline errors jumping inputs while typing, and autocompletes/dropdowns rendered in-flow inside modals (resizing the modal on every keystroke).
- Audit every async fetch, clipboard copy, and mutation for all four states (idle, `~300ms`-delayed pending, done, and non-stranding failed state with `Retry` or manual fallback), plus bare 'No data' / '0 results' empty views and unexplained disabled buttons.
- Check forms for keystroke-by-keystroke premature error nagging, blocked paste on password/OTP fields, vague messages ('Invalid input'), or lost user input on failure.

**Fix:**
- Zero out load/hydration CLS: set explicit dimensions or `aspect-ratio` on every `<img>`, `<svg>`, `<video>`, and avatar wrapper, match skeleton bars to full `line-height` (or `<Row loading />`), preserve previous list data while filtering/sorting (`keepPreviousData`), fix table column widths, and replace `if (!mounted) return null` with same-size server-safe shells.
- Zero out interaction CLS: delay spinners `~300ms` (hold `>= 400ms`), lock button width via `1 / 1` CSS grid cell stacking (`visibility: hidden`), reserve space or anchor conditional buttons/errors/counts out of tight flow, float modal autocompletes/menus via `position: absolute` or portals, use `box-shadow`/`outline` instead of `border-width` changes, and reserve bold tab width (or keep `font-weight` constant).
- Cover empty and error states cleanly: replace bare empties with title + guidance + primary action (or 'Clear filters' echoing the query), validate on blur/submit (clearing immediately on fix), wire `aria-invalid` + `aria-describedby`, preserve input with `Retry`/fallback, support `Cmd/Ctrl+Enter` on composers, and explain any disabled state nearby.

### 7. Focus, keyboard and accessibility (`accessibility`)
Load rules: `get_rules("accessibility")`, `get_rules("antipatterns")`

**Check:**
- Find clickable `<div>`/`<span>` elements, `<button>` elements inside forms missing `type="button"`, and nested interactives (button inside clickable card, link inside link).
- Verify every interactive control has an un-animated, un-clipped `:focus-visible` indicator (`>= 3:1`) on every surface.
- Check keyboard flows: natural tab order (zero positive `tabindex`), dialogs/drawers marking background `inert`, closing on `Escape` and restoring trigger focus, roving Arrow-key nav on tabs/menus/radios, and keyboard access on `overflow-x: auto` tables/code.
- Check form `<label htmlFor>`, `autocomplete`, mobile `inputMode` / `enterKeyHint`, icon-only `aria-label`, image `alt`, single `<h1>` heading hierarchy, `role="status"` live announcements, `@media (forced-colors: active)`, and `200%` zoom.

**Fix:**
- Convert clickable `<div>`/`<span>` elements to native `<button type="button">` or `<a href>` and untangle nested card actions using a stretched primary link (`::after { inset: 0 }`).
- Add crisp `:focus-visible` rings (fixing any `overflow: hidden` clipping), `aria-label` on icon buttons, `autocomplete` + `inputMode` on inputs, and mounted `role="status"` announcements for silent updates.
- Fix modal/drawer focus trapping, background `inert` + `overscroll-behavior: contain`, `Escape` dismissal, and exact trigger focus restoration.

### 8. Motion (`motion`)
Load rules: `get_rules("motion")`, `get_rules("details")`

**Check:**
- Check restraint first: remove animations on 100+/day keyboard actions (command palettes, keyboard shortcuts), strip hover lifts/scales from static cards, table rows, dropdown triggers, and images, and never double-animate a container and its children.
- Audit broken or fragile motion: transitions declared only on `:hover`, `transition: all`, `@keyframes` or `isAnimating` locks on interruptible toggles, `ease-in` on entrances, layout-thrashing animations (`width`, `height`, `top`, `left`), popovers scaling from `center` or `scale(0)`, closing overlays missing `pointer-events: none`, two chevron SVGs swapping harshly instead of one rotating, or sliding indicators that fly from `(0, 0)` on mount or lose text contrast mid-slide.
- Identify flat, snapping interactive primitives that genuinely benefit from lightweight motion (segmented controls, tab bars, expandable disclosures/accordions, tiered sidebar groups, menus/popovers, toolbars with adjacent tooltips, `Copy` → `Check` buttons, and live counters).
- Verify every CSS/JS animation and smooth-scroll rule honors `@media (prefers-reduced-motion: reduce)` and gates hover effects behind `@media (hover: hover) and (pointer: fine)`.

**Fix:**
- Upgrade flat primitives selectively using fail-safe recipes from `details` that obey the Zero-Broken-Motion Contract (zero mount flash via static fallback until `data-ready` + next-frame `data-animate` or `initial={false}`, live `ResizeObserver` sync with transitions paused on resize, smooth 5×/sec interruption, and zero CLS): concentric sliding tab/segmented pills (dual-layer `clip-path: inset(... round R)` when text color inverts, or `translate3d` background pill), `grid-template-rows: 0fr → 1fr` disclosures with a single rotating chevron SVG, `1 / 1` grid-stacked blur-crossfade icon swaps (`Copy` → `Check`), and optional `TextMorph` counter/label swaps.
- Declare exact-property CSS transitions on base selectors, add subtle `:active:not(:disabled)` press feedback (`scale(0.97–0.985)`, ideally on a `::before` shape layer, never on menu triggers or cards), anchor popovers/menus to their trigger (`transform-origin`, starting at `scale(0.96)` + `opacity: 0` with `pointer-events: none` on exit; keep modals centered), and implement `[data-instant]` `0ms` tooltip warmup.
- Add `@media (prefers-reduced-motion: reduce)` overrides (and JS `matchMedia` guards) collapsing spatial travel and sliding pills into instant state changes or quiet opacity fades.

### 9. Responsive and touch (`responsive`)
Load rules: `get_rules("spacing")`, `get_rules("antipatterns")`

**Check:**
- Test narrow mobile widths (`~375px`) and desktop widths for horizontal page scroll, `100vw` (`w-screen`) scrollbar shifts, rigid widths `> 320px`, or missing `min-width: 0` on flex/grid children.
- Check for `100vh` clipping under mobile browser bars, `100dvh` causing mid-scroll reflow on static hero sections (where `100svh` belongs), missing `viewport-fit=cover` / `env(safe-area-inset-*)` on fixed bottom chrome, and sticky headers starving short screens.
- Check touch hit areas (`< 40×40px`), mobile input font sizes (`< 16px` triggers iOS focus zoom), and `maximum-scale=1` / `user-scalable=no` zoom locks.
- Check for sticky `:hover` styles on touch devices (missing `@media (hover: hover)`) and actions hidden behind hover alone.

**Fix:**
- Replace `100vw` with `100%`, wrap wide tables and `<pre>` blocks in `overflow-x: auto` containers, switch rigid tracks to `minmax(0, 1fr)`, and add `min-width: 0` + `overflow-wrap: anywhere` for long identifiers.
- Use `100svh` on static page sections and `100dvh` on dynamic full-screen overlays/sheets, pad fixed edges with `env(safe-area-inset-*)`, raise mobile form inputs to `>= 16px`, and expand compact touch targets to `>= 40×40px` via `::after` hit areas.
- Gate hover effects behind `@media (hover: hover)` and expose hover-only actions on touch and keyboard.

### 10. Copy and microcopy (`copy`)
Load rules: `get_rules("copy")`, `get_rules("states")`

**Check:**
- Check buttons and confirmation dialogs for vague labels ('OK', 'Submit', 'Yes', 'Confirm', 'Click here').
- Check error messages, empty states, and pending indicators for raw status codes, developer jargon, blameful or cute filler ('Oops!'), generic 'Loading...', or decorative eyebrow/`01 02 03` filler copy.
- Check count strings for `1 items` pluralization bugs, mixed Title Case vs sentence case, straight quotes/apostrophes, or ASCII `...` in UI prose.

**Fix:**
- Use specific verb+noun labels ('Save changes', 'Delete API key', 'Send invite') with safe default focus on destructive confirmations, and cut echoed eyebrows or decorative filler.
- Rewrite errors to state what failed and how to fix it, name the active work in pending states ('Saving…', 'Searching…'), and handle `0` / `1` / `n` counts cleanly.
- Standardize on sentence case and real typographic punctuation (`’`, `“`, `”`, `…`, `–`, `×`) in UI copy while keeping straight quotes in code.

### 11. Consistency and cleanup (`consistency`)
Load rules: `get_rules("surfaces")`, `get_rules("antipatterns")`, `get_rules("checklist")`

**Check:**
- Adversarial second-pass audit across every file in your Step 1 ledger: re-verify concentric nested border-radii (`inner = outer - inset`), equal 3-sided insets on inner chips/buttons/`<kbd>`, uniform sibling card/row paddings, exact row control heights (`width === height` on icon buttons), and zero remaining box-in-a-box double containers.
- Check icon stroke weights, optical sizing beside text, `flex-shrink: 0`, mixed icon sets, doubled `1px` border seams, and `overflow: hidden` clipping shadows or focus rings.
- Hunt for affordance lies and redundant UI: duplicate links or CTAs shown twice in the same view (e.g. header + footer on one screen), hover/pointer/scale styles on static cards or images, `title` attributes hiding required info, or links indistinguishable from prose.
- Interrupt every animation mid-flight (5× rapid clicks, `Escape` at 30% open, window resize, `prefers-reduced-motion: reduce`), run `audit_code` (or `npx github:cortez/uipolish`) on touched UI files, and stress-test worst-case data (60-char unbroken emails/URLs, 1-char names, missing fields, `0` items, `999,999+` counts, `z-index: 9999` sprawl, dead CSS).

**Fix:**
- Fix every remaining `HIGH`, `MEDIUM`, and `LOW` craft defect uncovered in the second pass—never leave smaller concentric radius, padding, height-parity, or CLS glitches unaddressed.
- Remove duplicate links/actions and echoed copy from the same view, strip false hover/scale affordances from static elements, harden containers against extreme content, replace `z-index: 9999` with a clean layer scale, and verify every item in `get_rules("checklist")` is a firm yes.

### 12. Report (`report`)
Load rules: `get_rules("checklist")`

**Check:**
- Run project verification checks (typecheck, lint, tests, build).
- Whenever a local dev server or browser tool is available, inspect rendered views at `1440px` desktop and `375px` mobile: check computed `borderRadius` vs `padding` on nested containers, sibling control `offsetHeight`, horizontal overflow (`scrollWidth <= clientWidth`), light/dark themes, `200%` zoom, keyboard Tab flow, and `PerformanceObserver` `layout-shift` entries across load and key interactions.
- Confirm zero regressions in brand identity, dark mode, mobile layout, animation interruptibility, or keyboard flows—fixing anything spotted before reporting.

**Fix:**
- Return a tight, scannable final report (bullet points, one line per item, no step-by-step recap; omit empty sections) and state clearly which checks ran (live browser + build vs static + build).

## Final report format

Keep the final report short and scannable: one-line bullets, no step-by-step recap, no repeating unchanged rules, and omit any section that has nothing to report:
1. **Changed** — key consolidations, geometry/CLS fixes, and micro-motion upgrades made (brief bullets with file paths, grouped by area rather than all 12 steps).
2. **Left for you** — only if needed: open product/copy/brand decisions or items blocked on external services.
3. **Checks** — one line stating exactly what ran and passed (e.g. typecheck, lint, tests, build, static scan, plus live `1440px`/`375px` browser DOM & CLS verification or static-only note).
