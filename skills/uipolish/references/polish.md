# UI Polish pass

Run a universal frontend craft sweep: consolidate the project's duplicated UI primitives, fix spacing, typography, contrast, states, accessibility, motion, responsive layout and copy directly in the codebase, and finish with a short report, without overwriting the project's brand or design system.

## Target & ground rules
- **Scope:** whole app
- **Preserve the project's design system:** Keep the project's own brand colors, font families, corner-radius personality (sharp, rounded, or pill), borders/shadows, and component library. Fix inconsistencies and craft defects rather than imposing a rival aesthetic.
- **Consolidate natively:** Unify duplicated or ad-hoc UI controls into the project's own canonical components and tokens without breaking public props or routing.
- **Load rules as you go:** Before auditing or editing a category, call `get_rules` for the topics listed in that step (pass `topics: [...]` to batch multiple topics in one call).
- **Fix, don't just audit:** Apply clean, surgical fixes directly in the codebase, then verify they compile and hold up across light/dark themes, keyboard navigation, and `375px` mobile viewports.

Stack note: Detect the project's framework, component library, and styling system in step 1 and work natively inside it, preserving its visual identity.

## Ordered polish steps

### 1. Inventory (`inventory`)
Load rules: `get_rules("foundations")`

**Check:**
- List the routes, pages, layouts, shared UI components and global stylesheets in scope.
- Detect the framework, component library (shadcn/ui, Radix, Base UI, React Aria, Headless UI, MUI, or custom), styling approach (CSS modules, Tailwind, CSS variables, styled system) and existing design tokens.
- Identify duplicated, hand-rolled, or inconsistent UI primitives (buttons, inputs, selects, dialogs, menus, tabs, tables, toasts, tooltips, badges) that should be consolidated.
- Check whether the project ships light mode only or both light and dark themes, and whether a pre-paint theme script prevents reload flashes.

**Fix:**
- Record existing token names and conventions so every subsequent fix extends the project's system instead of introducing parallel tokens or conflicting styles.
- Close global CSS hygiene gaps (`scrollbar-gutter: stable`, `-webkit-font-smoothing: antialiased`, `-webkit-tap-highlight-color: transparent` paired with `:active` feedback, `color-scheme`, and `min-width: 0` overflow guards).

### 2. Consolidate UI primitives (`consolidate`)
Load rules: `get_rules("foundations")`, `get_rules("surfaces")`

**Check:**
- Find duplicated implementations of the same primitive (multiple ad-hoc buttons, inconsistent cards, custom modals without focus traps, hand-rolled menus or tooltips) scattered across views.
- Find repeated literal colors, radii, border weights, shadows, and durations that should read from the project's existing tokens or theme config.

**Fix:**
- Consolidate duplicate or one-off UI primitives into the project's own canonical components, extending existing variants and props rather than inventing a rival design system.
- Preserve the project's visual identity: keep its palette, typefaces, corner style (sharp, rounded, or pill), and border/shadow language intact.
- Delete dead duplicate component files and unused ad-hoc styles left behind after consolidation.

### 3. Layout, spacing and alignment (`layout`)
Load rules: `get_rules("spacing")`

**Check:**
- Find arbitrary spacing literals (`13px`, `17px`, `22px`, `28px`) that fall off the project's 4px/8px spacing scale.
- Check grouping hierarchy: space inside a group must be at most half the space between groups (label→field < field→field < section→section), relying on space before divider lines.
- Check leading-edge alignment across headings, prose, cards and form fields, equal control heights across shared toolbar/form rows, and optical alignment on leading-icon buttons and avatars beside multi-line text.
- Check for per-child margin leaks where parent flex/grid `gap` should own the rhythm.

**Fix:**
- Snap off-scale margins, paddings and gaps to the project's spacing scale and replace sibling margins with parent `gap`.
- Equalize control heights in shared rows, tighten leading-icon inline padding slightly (`2–4px` less than trailing text padding on pills), align avatars/checkboxes to the first text line, and set prose heading space before to `2–3×` space after.

### 4. Typography (`typography`)
Load rules: `get_rules("typography")`

**Check:**
- Check for stray ad-hoc font sizes/weights, headings inheriting loose `1.5` body line-height, or buttons/badges missing tight `line-height: 1`.
- Check `text-wrap: balance` on headings/short titles, `text-wrap: pretty` on body copy, and prose reading measure (`max-width: 65ch`).
- Check body text under `20px` for unnecessary `letter-spacing` (which disables ligatures and fights optical sizing) and raw `font-feature-settings` where CSS properties exist.
- Check counters, timers, prices, percentages, pagination ranges and table numbers for missing `font-variant-numeric: tabular-nums`, and IDs/hashes for distinguishable glyphs.
- Check where readable text (names, titles, filenames, chips) is prematurely truncated with `...`, or where webfonts shift layout on swap.

**Fix:**
- Tighten heading line-heights (`1.1–1.25`), consolidate stray type sizes/weights into the project's scale, remove tracking on body copy under `20px`, and cap prose measure around `60–68ch`.
- Add `text-wrap: balance` on headings, `text-wrap: pretty` on body copy, descender-clearing link underlines (`text-underline-offset`), and `font-variant-numeric: tabular-nums` on dynamic or aligned numbers.
- Let essential labels wrap; reserve single-line truncation for fixed-height cells and read-only tokens with full values reachable.

### 5. Color, contrast and theming (`color`)
Load rules: `get_rules("surfaces")`

**Check:**
- Verify body text meets WCAG AA contrast (`>= 4.5:1`) and large text, icons, input borders and focus rings meet `>= 3:1` in every theme the project ships.
- Check page-vs-surface separation and dark-mode physics (elevated surfaces step slightly lighter in dark mode with crisp borders, never muddy dark drop shadows).
- Hunt for hardcoded `#fff`, `#000`, single-theme grays, or screenshots/avatars whose light or dark edges bleed into matching backgrounds.
- Check accent and status color restraint: one primary accent for emphasis/selected states, semantic green/amber/red reserved strictly for status (never conveyed by color alone).

**Fix:**
- Replace hardcoded colors with semantic theme tokens, strip dark-mode drop shadows in favor of surface lightness steps, and ensure `color-scheme` and `::selection` match the active theme.
- Raise contrast on muted text, placeholders, status badges and control borders that fall below AA in either theme.
- Add a subtle `1px` pure-neutral inner outline (`oklch(0 0 0 / 0.08)` light, `oklch(1 0 0 / 0.1)` dark, `outline-offset: -1px`) on screenshots, thumbnails and avatars.

### 6. States (loading, empty, error, disabled) (`states`)
Load rules: `get_rules("states")`, `get_rules("details")`

**Check:**
- Audit every async fetch, clipboard copy, and mutation for all four states: idle, pending/loading, done, and failed with retry.
- Check for loading flashes under `~300ms`, buttons that shrink/reflow when swapping labels or showing a spinner, `1px → 2px` focus/active border jumps, bold active tabs shifting neighbors, and unreserved image/async heights.
- Check every list, table, search and filter view for bare 'No data' / '0 results' strings or stranded table headers.
- Check forms for keystroke-by-keystroke premature error nagging, blocked paste on password/OTP fields, vague messages ('Invalid input'), or lost user input on error.
- Check disabled controls that hide why they cannot be used.

**Fix:**
- Delay loading indicators `~300ms` (hold `>= 400ms` once shown), lock button width by stacking resting label and spinner/copied label in one `grid-area: 1 / 1` cell (`visibility: hidden`), reserve `aspect-ratio` / `min-height` on media and async containers, and consider `TextMorph`-style grapheme/digit morphing (see `details`) on live counters and Copy/Save confirmations.
- Replace bare empties with a clear title, one sentence of guidance, and a primary action (or 'Clear filters' echoing the query for search/filter empties).
- Validate fields on blur/submit, clear errors immediately once fixed, focus the first invalid field on submit, link via `aria-invalid` + `aria-describedby`, preserve input on failure with Retry, and support `Cmd/Ctrl+Enter` on multi-line composers.
- Prefer enabled controls with clear validation over unexplained disabled buttons; when disabled, explain why visibly nearby.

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
- Check frequency first: remove animations on high-frequency keyboard actions (command palettes, keyboard tab switches) and tame twitchy hover lifts or scales `> 3%`.
- Check for transitions declared only on `:hover`, `transition: all`, `@keyframes` used on interruptible toggles, `ease-in` on entrances, or layout-thrashing animations (`width`, `height`, `top`, `left`, `box-shadow`).
- Check popovers/menus scaling from `center` instead of their trigger (`transform-origin`) or entering from `scale(0)`, tooltips lacking initial hover delay + instant adjacent warmup, and stateful icon swaps snapping harshly.
- Verify every CSS/JS animation and smooth-scroll rule honors `@media (prefers-reduced-motion: reduce)` by resolving cleanly to its end state.

**Fix:**
- Declare exact-property CSS transitions on base selectors, make `:active` press instant (`scale(0.97–0.985)`—ideally on a `::before` shape layer so text stays razor-sharp, see `details`) with eased or CSS `linear()` spring release, and keep exits shorter than entrances under a `380ms` ceiling.
- Anchor popovers/menus to their trigger (`transform-origin`, starting from `scale(0.95–0.98)` + `opacity: 0`; keep modals centered), implement tooltip warmup (`~350ms` initial delay, `0ms` while warm), and animate auto-height disclosures via `grid-template-rows: 0fr → 1fr`.
- Add `@media (prefers-reduced-motion: reduce)` overrides (and JS `matchMedia` guards) stripping spatial travel while preserving meaning.

### 9. Responsive and touch (`responsive`)
Load rules: `get_rules("spacing")`, `get_rules("antipatterns")`

**Check:**
- Test narrow mobile widths (`~375px`) and desktop widths for horizontal page scroll, rigid widths `> 320px`, or missing `min-width: 0` on flex/grid children.
- Check for `100vh` clipping under mobile browser bars, missing `viewport-fit=cover` / `env(safe-area-inset-*)` on fixed bottom chrome, and sticky headers starving short screens.
- Check touch hit areas (`< 40×40px`), mobile input font sizes (`< 16px` triggers iOS focus zoom), and `maximum-scale=1` / `user-scalable=no` zoom locks.
- Check for sticky `:hover` styles on touch devices (missing `@media (hover: hover)`) and actions hidden behind hover alone.

**Fix:**
- Wrap wide tables and `<pre>` blocks in `overflow-x: auto` containers, switch rigid tracks to `minmax(0, 1fr)`, and add `min-width: 0` + `overflow-wrap: anywhere` for long identifiers.
- Replace `100vh` with `100dvh` (or `100svh`), pad fixed edges with `env(safe-area-inset-*)`, raise mobile form inputs to `>= 16px`, and expand compact touch targets to `>= 40×40px` via `::after` hit areas.
- Gate hover effects behind `@media (hover: hover)` and expose hover-only actions on touch and keyboard.

### 10. Copy and microcopy (`copy`)
Load rules: `get_rules("copy")`, `get_rules("states")`

**Check:**
- Check buttons and confirmation dialogs for vague labels ('OK', 'Submit', 'Yes', 'Confirm', 'Click here').
- Check error messages, empty states, and pending indicators for raw status codes, developer jargon, blameful or cute filler ('Oops!'), or generic 'Loading...'.
- Check count strings for `1 items` pluralization bugs, mixed Title Case vs sentence case, straight quotes/apostrophes, or ASCII `...` in UI prose.

**Fix:**
- Use specific verb+noun labels ('Save changes', 'Delete API key', 'Send invite') with safe default focus on destructive confirmations.
- Rewrite errors to state what failed and how to fix it, name the active work in pending states ('Saving…', 'Searching…'), and handle `0` / `1` / `n` counts cleanly.
- Standardize on sentence case and real typographic punctuation (`’`, `“`, `”`, `…`, `–`, `×`) in UI copy while keeping straight quotes in code.

### 11. Consistency and cleanup (`consistency`)
Load rules: `get_rules("antipatterns")`, `get_rules("checklist")`

**Check:**
- Check nested border-radii for concentric geometry (`inner = outer - padding`) and stray off-scale corner radii.
- Check icon stroke weights, optical sizing beside text, `flex-shrink: 0`, and mixed icon sets.
- Hunt for affordance lies and redundant UI: duplicate links or CTAs shown twice in the same view (e.g. top bar + footer on one screen), eyebrows echoing the subtitle beneath them, hover/pointer styles on static cards, `title` attributes hiding required info, or links indistinguishable from plain text.
- Stress-test views against worst-case real data (60-char unbroken emails/URLs, 1-char names, missing optional fields, `0` items, `999,999+` badge counts), `z-index: 9999` sprawl, and dead CSS.

**Fix:**
- Align radii to one consistent scale with concentric nested corners, unify icon sizing/stroke weight, and collapse doubled `1px` borders.
- Remove duplicate links, repeated actions, and echoed copy from the same view, strip false hover/pointer affordances from static elements, harden containers against extreme content lengths, replace `z-index: 9999` with a clean layer scale, and run `get_rules("checklist")`.

### 12. Report (`report`)
Load rules: `get_rules("checklist")`

**Check:**
- Re-verify affected views after edits (typecheck, lint, build, plus live browser, `375px` mobile, dark-mode, `200%` zoom and keyboard Tab check when available).
- Confirm zero regressions in brand identity, dark mode, mobile layout, or keyboard flows.

**Fix:**
- Return a tight, scannable final report (bullet points, one line per item, no step-by-step recap; omit empty sections).

## Final report format

Keep the final report short and scannable: one-line bullets, no step-by-step recap, no repeating unchanged rules, and omit any section that has nothing to report:
1. **Changed** — key consolidations and craft fixes made (brief bullets with file paths, grouped by area rather than all 12 steps).
2. **Left for you** — only if needed: open product/copy/brand decisions or unverified items.
3. **Checks** — one line with what ran and passed (e.g. typecheck, lint, build).
