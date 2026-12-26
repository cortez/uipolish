// Static, deterministic polish pass generator shared by the MCP `polish` tool,
// the /docs/polish page, /llms.txt, the REST API, and the agent skill. Zero I/O
// per call; default output is precomputed and parameter combinations are memoized.

export const FRAMEWORKS = [
  "react",
  "next",
  "vue",
  "svelte",
  "astro",
  "remix",
  "solid",
  "angular",
  "html",
  "tailwind",
  "other",
] as const;
export type Framework = (typeof FRAMEWORKS)[number];

export const SURFACES = [
  "marketing",
  "dashboard",
  "saas",
  "ecommerce",
  "mobile-web",
  "internal-tool",
  "ai-app",
  "other",
] as const;
export type Surface = (typeof SURFACES)[number];

export const MODES = ["fix", "review"] as const;
export type PolishMode = (typeof MODES)[number];

export type PolishStep = {
  id: string;
  number: number;
  title: string;
  summary: string;
  rules: string[];
  checks: string[];
  fixes: string[];
};

export const POLISH_STEPS: readonly PolishStep[] = [
  {
    id: "inventory",
    number: 1,
    title: "Inventory",
    summary: "Run a baseline static scan, build a complete route and component ledger, map tokens and themes, and close global CSS gaps.",
    rules: ["foundations"],
    checks: [
      "Build an explicit file ledger of every route, layout, page, modal/sheet, form, table, toolbar, card, and shared UI primitive in scope—read their actual markup and styles rather than relying on a few regex greps, and run a baseline static scan (`npx github:cortez/uipolish` or batch `audit_code({ files })`) to queue every deterministic defect upfront.",
      "Detect the framework, component library (Radix, Base UI, React Aria, Headless UI, MUI, or custom primitives), styling system (CSS modules, Tailwind, CSS variables, styled system), existing tokens, and whether a local dev server or browser tool is available for live DOM inspection.",
      "Identify duplicated, hand-rolled, or one-off UI controls (buttons, inputs, selects, dialogs, menus, tabs, segmented controls, tables, toasts, tooltips, badges), redundant box-in-a-box container wrappers, and views with competing primary CTAs.",
      "Check light/dark theme setup, pre-paint theme script (zero reload flash), dual light/dark `<meta name=\"theme-color\">`, Windows dark-mode native `<select>` colors, and global CSS hygiene.",
    ],
    fixes: [
      "Record existing token names, spacing/radius scales, and control height tiers so every edit works natively inside the project's design system.",
      "Close global CSS hygiene gaps (`scrollbar-gutter: stable`, `-webkit-font-smoothing: antialiased`, `-webkit-tap-highlight-color: transparent` paired with `:active` feedback, `color-scheme`, dual `theme-color`, `overflow-x: clip` over sticky-breaking `overflow-x: hidden`, `user-select: none` on controls only—never on `body`, and `min-width: 0` overflow guards).",
    ],
  },
  {
    id: "consolidate",
    number: 2,
    title: "Consolidate UI primitives",
    summary: "Upgrade shared primitives first for app-wide leverage, collapse double containers, and establish one primary CTA per surface.",
    rules: ["foundations", "surfaces"],
    checks: [
      "Find duplicated implementations of the same primitive (ad-hoc buttons, mismatched select triggers, inconsistent cards, custom modals without focus traps, hand-rolled menus or tabs) across the ledger.",
      "Find box-in-a-box double containers (bordered card nested inside another bordered wrapper), screens or dialogs with multiple competing primary-filled buttons, non-brand AI decoration (colored left accent stripes on cards/rows, glowing borders, pulsing dots, sparkle icons on non-AI controls, emojis used as UI icons, unactionable vanity KPI tiles), and repeated literal colors, radii, border weights, shadows, and durations.",
    ],
    fixes: [
      "Polish canonical shared primitives first so every screen upgrades simultaneously—standardizing shared control heights (`32px`, `36px`, `40px`, or `44px`), `1 : 1` square/circle icon-only buttons (`width === height`), one consistent SVG icon set (replacing emoji or generic sparkle icons), `:focus-visible` rings, and tactile `:active` feedback.",
      "Establish clear action hierarchy (at most one primary-filled CTA per view/dialog, stepping sibling actions down to secondary/outline/ghost and keeping inline destructive triggers calm until hovered/confirmed), strip non-brand decorative borders/glows/KPI clutter, collapse redundant double containers where a single surface or whitespace carries grouping, and delete dead duplicate styles.",
    ],
  },
  {
    id: "layout",
    number: 3,
    title: "Layout, spacing and alignment",
    summary: "Fix concentric radii, 3-sided nested insets, proximity, full-row click targets, table alignment and non-nested dialogs.",
    rules: ["spacing", "surfaces"],
    checks: [
      "Audit every nested rounded pair (card → inner panel/image, modal → callout, menu/popover → item, segmented track → active pill, input/pill → trailing button or `<kbd>`) for concentric math: `innerRadius = max(0px, outerRadius - inset)` when inset `<= 24px` (pill inside pill stays pill). Flag every matching parent/child radius (e.g. `rounded-xl` inside `rounded-xl p-3`).",
      "Check trailing/leading chips, `<kbd>` shortcuts, and action buttons inside inputs, search bars, and pills for equal 3-sided inset clearance: top, bottom, and outer-edge inline gap must match (`inlineInset = (outerHeight - innerHeight) / 2`, never `6px` top/bottom with `12px` trailing padding).",
      "Check container padding uniformity, proximity, and flow order: off-grid literals (`11px`, `13px`, `15px`, `17px`, `22px`), random padding drift across sibling cards/rows/modals (`p-3` vs `p-5` vs `px-4 py-6`), controls detached from the content they modify, broken grouping ratios (inner gap must be `<=` half outer gap), primary work pushed below the laptop fold, domain-backwards flow order (e.g. checkout totals placed above shipping fields instead of right above the commit button), and sibling margin leaks.",
      "Check pixel-exact height parity across buttons, inputs, selects, switches, and `1 : 1` icon triggers sharing a row/toolbar, navigable list/table rows that only expose a tiny `'View'` link instead of a full-row click target with a pre-hover cue (`›`), nested modals (a second modal opening over an active modal), unbounded secondary lists needing a `'Show more'` cap, data table column alignment (text left, numeric/currency/percentage right-aligned with `tabular-nums`), bounded modal body scrolling (`max-height: min(85dvh, 720px)`), equal stretched grid card heights, optical icon padding, zero dead zones between checkboxes/radios and their `<label>`, and raw `<textarea>` resize handles.",
    ],
    fixes: [
      "Align every nested corner pair to exact concentric math (`outerRadius = innerRadius + inset`, e.g. `16px` card + `8px` pad → `8px` inner; `14px` menu + `6px` pad → `8px` item; `12px` track + `4px` pad → `8px` pill), recalculating radii whenever padding changes.",
      "Match inline-end (or inline-start) padding on bars holding inner buttons, badges, or `<kbd>` hints to `(outerHeight - innerHeight) / 2` so all three outer gaps match visually.",
      "Snap off-scale paddings and gaps to the project's 4px/8px scale, co-locate controls beside what they change, standardize sibling card/modal/row paddings to one clean tier, place summaries/totals in natural domain decision order, replace per-child margins with parent `gap`, and set prose heading space before to `2–3×` space after.",
      "Equalize control heights in shared rows (`width === height` on icon-only buttons), make navigable list/table rows fully clickable (`::after { inset: 0 }` on the primary link + quiet trailing chevron `›`), replace nested modals with inline token/combobox pickers or single-dialog step swaps, cap long secondary lists behind `'Show more'`, right-align numeric/currency table columns (matching `<th>` and `<td>` with opaque sticky headers), bound tall modal bodies (`overflow-y: auto; overscroll-behavior: contain` with pinned header/footer), stretch grid cards evenly, align headers/toolbars to content column edges, trim icon-side button inline padding by `2–4px`, merge checkbox/radio + label hit areas, and set `resize: none` on styled `<textarea>` fields.",
    ],
  },
  {
    id: "typography",
    number: 4,
    title: "Typography",
    summary: "Fix type hierarchy, heading leading, wrapping, measure, monospace discipline, font-swap metrics and tabular figures.",
    rules: ["typography"],
    checks: [
      "Check for stray ad-hoc font sizes/weights, unloaded weights causing browser faux-bold, headings inheriting loose `1.5` body line-height, tight `line-height` + `overflow: hidden` clipping descenders or stacked diacritics (`Đặng`), or single-line buttons/badges missing `line-height: 1`.",
      "Check `text-wrap: balance` on headings/short titles, `text-wrap: pretty` on body copy, and prose reading measure (`max-width: 65ch`, without artificially cramping data tables or wide lists).",
      "Check body text under `20px` for unnecessary `letter-spacing` (which disables ligatures and fights optical sizing), gratuitous all-caps eyebrow headers, and raw `font-feature-settings` where CSS properties exist.",
      "Check monospace discipline (monospace used decoratively on dropdown options, menu items, or ordinary UI labels instead of strictly code, commands, paths, and IDs), counters/timers/prices/percentages/table numbers missing `font-variant-numeric: tabular-nums`, `spellCheck={false}` on emails/codes/keys, `translate=\"no\"` on brand/code tokens, and webfonts missing metric-matched fallbacks (`size-adjust` / `next/font`).",
      "Check where readable text (names, titles, filenames, chips) is prematurely truncated with `...` or hides distinguishing file extensions.",
    ],
    fixes: [
      "Tighten heading line-heights (`1.1–1.25`) without clipping diacritics/descenders, set `line-height: 1` on single-line controls, consolidate stray type sizes/weights into loaded weights on the project's scale, remove tracking on body copy under `20px`, and cap prose measure around `60–68ch`.",
      "Reserve monospace strictly for machine-readable code, commands, and IDs (using the body font on menus, dropdowns, and prose labels), add `text-wrap: balance` on headings, `text-wrap: pretty` on body copy, descender-clearing link underlines (`text-underline-offset`), metric-matched font fallbacks, `dir=\"auto\"` on user-supplied names/messages, and `font-variant-numeric: tabular-nums` on dynamic or aligned numbers.",
      "Let essential labels wrap cleanly; reserve truncation for fixed-height cells (using middle truncation on filenames/IDs so extensions and suffixes remain visible).",
    ],
  },
  {
    id: "color",
    number: 5,
    title: "Color, contrast and theming",
    summary: "Establish three-tier text contrast hierarchy, exception-only badges, WCAG AA contrast, dark-mode lightness and image outlines.",
    rules: ["surfaces"],
    checks: [
      "Verify clear three-tier text contrast hierarchy (primary titles/values, secondary descriptions, tertiary timestamps/metadata) where body text meets WCAG AA (`>= 4.5:1`) and large text, icons, input borders and focus rings meet `>= 3:1` in every theme.",
      "Check page-vs-surface separation, minimal non-nested borders, decorative colored left accent borders (`border-l-4`) on cards/rows, dark-mode physics (elevated surfaces step slightly lighter in dark mode with crisp borders, never muddy dark drop shadows), neutral gray text sitting awkwardly on saturated colored fills, heavy `backdrop-filter` blurs (`>= 24px`), and parent `overflow: hidden` wrappers that slice off card shadows or rounded borders.",
      "Hunt for hardcoded `#fff`, `#000`, single-theme grays, glowing borders, gratuitous gradients, washed-out low-opacity yellow hover fills, muddy sRGB gradient midpoints, or screenshots/avatars whose light or dark edges bleed into matching backgrounds.",
      "Check accent, status, and exception-only badge restraint: one primary accent for emphasis/selected states, semantic green/amber/red reserved strictly for meaning, and colored badges shown **only for exceptions** the user must notice (`Delayed`, `Failed`) rather than green/blue default-state pills repeated on every normal row.",
    ],
    fixes: [
      "Establish distinct primary/secondary/tertiary foreground tiers within AA contrast, replace hardcoded colors with semantic theme tokens, remove decorative colored left borders/glows/nested borders, strip dark-mode drop shadows in favor of surface lightness steps, tint secondary text on colored fills from that hue, interpolate multi-hue gradients `in oklab`/`in oklch`, cap backdrop blurs (`8–16px` with opaque reduced-transparency fallback), unclip sliced card shadows/borders, and sync `color-scheme` and `::selection`.",
      "Remove default-state colored badges so exception badges stand out immediately (leaving normal rows plain text or quiet neutral metadata), and raise contrast on muted text, placeholders, status badges, and control borders that fall below AA in either theme.",
      "Add a subtle `1px` pure-neutral inner outline (`oklch(0 0 0 / 0.08)` light, `oklch(1 0 0 / 0.1)` dark, `outline-offset: -1px`) on screenshots, thumbnails and avatars.",
    ],
  },
  {
    id: "states",
    number: 6,
    title: "States (loading, empty, error, disabled)",
    summary: "Eliminate load and interaction CLS with one layout-matched skeleton, upgrade control selection, search/form UX, URL state and async states.",
    rules: ["states", "details"],
    checks: [
      "Audit load and hydration CLS: `<img>`, `<video>`, or inline `<svg>` missing intrinsic `width`/`height` or `aspect-ratio`; avatar `<img>` sized without sizing its wrapper; mismatched or chained loading skeletons (e.g. card-grid skeleton morphing into a list), empty states flashing before initial data resolves, skeletons sized to `font-size` instead of full `line-height`; filter/sort refetches collapsing lists to a tiny spinner; or `if (!mounted) return null` client hydration pops.",
      "Audit post-interaction CLS: buttons resizing when swapping labels (`Save` → spinner, `Copy` → `Copied`), `1px → 2px` focus/active border jumps, active/selected/hovered tabs or menu items shifting neighbors when bolded, conditionally revealed buttons (`Continue`), counts, or inline errors jumping inputs while typing, prepended items jumping scroll position, and autocompletes/dropdowns rendered in-flow inside modals (resizing the modal on every keystroke).",
      "Audit UX control selection, search, and wayfinding: auto-saving switches mixed inside explicit-Save forms (use checkboxes in forms, switches for instant preferences), 2–4 visible options hidden behind a dropdown instead of a 1-click segmented control/radio group, search bars missing whitespace trimming or one-click clear (`×` + `Escape`), tabs/filters/search missing URL query-param sync, detail sub-pages missing clear Back/breadcrumb return paths, inapplicable optional sections showing passive empty boxes instead of hiding cleanly, bare 'No data' empty views, and async actions missing any of the four states (idle, `~300ms`-delayed pending, done, non-stranding failed state with `Retry`).",
      "Check forms for ungrouped 6+ field walls, redundant helper sublabels on self-evident inputs, keystroke-by-keystroke premature error nagging, blocked paste on password/OTP fields, unguarded dirty-form navigation, vague messages ('Invalid input'), or lost user input on failure.",
    ],
    fixes: [
      "Zero out load/hydration CLS: set explicit dimensions or `aspect-ratio` on every `<img>`, `<svg>`, `<video>`, and avatar wrapper, use **one** unified skeleton matching the exact loaded layout geometry at full `line-height` (never chaining skeletons or flashing an empty state while loading), preserve previous list data while filtering/sorting (`keepPreviousData`), fix table column widths, and replace `if (!mounted) return null` with same-size server-safe shells.",
      "Zero out interaction CLS: delay spinners `~300ms` (hold `>= 400ms`), lock button width via `1 / 1` CSS grid cell stacking (`visibility: hidden`), reserve space or anchor conditional buttons/errors/counts out of tight flow, float modal autocompletes/menus via `position: absolute` or portals, preserve `scrollTop` on prepend, use `box-shadow`/`outline` instead of `border-width` changes, and keep `font-weight` constant (or reserve bold width) across hover and selection.",
      "Upgrade UX flows, empty states, and errors: match controls to choice count and save model, group multi-field forms into scannable single-column sections, trim search queries and add clear (`×` + `Escape`) + one-click Copy on read-only URLs/IDs, sync filter/tab/search state to the URL, add clear Back/breadcrumb wayfinding (`aria-current=\"page\"` on active nav), hide inapplicable optional empty widgets while giving actionable empties a clear title + feature value + CTA (or 'Clear filters'), validate on blur/submit (clearing immediately on fix, focusing first invalid field, wiring `aria-invalid` + `aria-describedby`), preserve input with `Retry`/fallback, support `Cmd/Ctrl+Enter` on composers, and explain any disabled state nearby.",
    ],
  },
  {
    id: "accessibility",
    number: 7,
    title: "Focus, keyboard and accessibility",
    summary: "Fix native semantics, unlabeled inputs, `:focus-visible`, focus traps, roving keyboard nav, form hints and live regions.",
    rules: ["accessibility", "antipatterns"],
    checks: [
      "Find clickable `<div>`/`<span>` elements (including `role=\"button\"` missing `tabIndex={0}` or `Enter`/`Space` key handlers), `<a href=\"#\">` action links, `<button>` elements inside forms missing `type=\"button\"`, unlabeled `<input>` fields (placeholder-only without `<label>` or `aria-label`), and nested interactives (button inside clickable card, link inside link).",
      "Verify every interactive control has an un-animated, un-clipped, un-obscured `:focus-visible` indicator (`>= 3:1`, `scroll-padding-top` clearing sticky headers) on every surface.",
      "Check keyboard and gesture flows: natural tab order (zero positive `tabindex`), dialogs/drawers marking background `inert`, closing on `Escape` and restoring trigger focus, roving Arrow-key nav on tabs/menus/radios, click + keyboard equivalents for every swipe/drag gesture, and keyboard access on `overflow-x: auto` tables/code.",
      "Check form `<label htmlFor>`, `autocomplete`, mobile `inputMode` / `enterKeyHint`, icon-only `aria-label`, image `alt`, single `<h1>` heading hierarchy, `role=\"status\"` live announcements, `@media (forced-colors: active)` (`border: 1px solid transparent` on shadow-only cards/controls), and `200%` zoom.",
    ],
    fixes: [
      "Convert clickable `<div>`/`<span>` and `<a href=\"#\">` elements to native `<button type=\"button\">` or `<a href>` and untangle nested card/row actions using a stretched primary link (`::after { inset: 0 }`).",
      "Wire every `<input>` to an explicit `<label htmlFor>` (or `aria-label` on self-evident search/filter bars), add crisp `:focus-visible` rings (fixing any `overflow: hidden` clipping or sticky-header overlap), `aria-label` on icon buttons, `autocomplete` + `inputMode` on inputs, tap/keyboard alternatives for drag/swipe gestures, and mounted `role=\"status\"` announcements for silent updates.",
      "Fix modal/drawer focus trapping, background `inert` + `overscroll-behavior: contain`, `Escape` dismissal, and exact trigger focus restoration.",
    ],
  },
  {
    id: "motion",
    number: 8,
    title: "Motion",
    summary: "Elevate flat UI primitives with lightweight, fail-safe CSS-first motion while keeping high-frequency actions instant.",
    rules: ["motion", "details"],
    checks: [
      "Check restraint first: remove animations on 100+/day keyboard actions (command palettes, keyboard shortcuts) and right-click context-menu entrances (`0ms`), strip hover lifts/scales from static cards, table rows, dropdown triggers, and images, and never double-animate a container and its children.",
      "Audit broken or fragile motion: transitions declared only on `:hover`, `transition: all`, `@keyframes` or `isAnimating` locks on interruptible toggles, `ease-in` on entrances, layout-thrashing animations (`width`, `height`, `top`, `left`) or parent CSS-variable updates during drag, popovers scaling from `center` or `scale(0)`, closing overlays missing `pointer-events: none`, two chevron SVGs swapping harshly instead of one rotating, theme toggles smearing colors, or sliding indicators that fly from `(0, 0)` on mount or lose text contrast mid-slide.",
      "Identify flat, snapping interactive primitives that genuinely benefit from lightweight motion (segmented controls, tab bars, expandable disclosures/accordions, tiered sidebar groups, menus/popovers, drawers/toasts, toolbars with adjacent tooltips, `Copy` → `Check` buttons, and live counters).",
      "Verify every CSS/JS animation and `scroll-behavior: smooth` rule honors `@media (prefers-reduced-motion: reduce)` (`motion-reduce:scroll-auto`) and gates hover effects behind `@media (hover: hover) and (pointer: fine)`.",
    ],
    fixes: [
      "Upgrade flat primitives selectively using fail-safe recipes from `details` that obey the Zero-Broken-Motion Contract (zero mount flash via static fallback until `data-ready` + next-frame `data-animate` or `initial={false}`, live `ResizeObserver` + `document.fonts.ready` sync with transitions paused on resize, smooth 5×/sec interruption, and zero CLS): concentric sliding tab/segmented pills (dual-layer `clip-path: inset(... round R)` when text color inverts, or `translate3d` background pill), `grid-template-rows: 0fr → 1fr` disclosures with a single rotating chevron SVG, `1 / 1` grid-stacked `blur(2px)` crossfade icon swaps (`Copy` → `Check`), and optional character-anchored label morphs or rolling-digit counters.",
      "Follow the strict easing tree (`cubic-bezier(0.23, 1, 0.32, 1)` ease-out for enter/exit with faster exits, `cubic-bezier(0.22, 1, 0.36, 1)` glide for on-screen moves, `cubic-bezier(0.32, 0.72, 0, 1)` for drawers/sheets, never `ease-in`), declare exact-property CSS transitions on base selectors, add subtle `:active:not(:disabled)` press feedback (`scale(0.97–0.985)`, ideally on `::before`), anchor popovers/menus to `transform-origin` (`scale(0.96)` + `opacity: 0`, `pointer-events: none` on exit; modals stay centered; context menus open in `0ms`), write drag transforms directly to `el.style.transform` with velocity dismissal and pause toast timers on `document.hidden`, freeze transitions for one frame during theme switches, and implement `[data-instant]` `0ms` tooltip warmup.",
      "Add `@media (prefers-reduced-motion: reduce)` overrides (and JS `matchMedia` guards) collapsing spatial travel and sliding pills into instant state changes or quiet opacity fades and resetting `scroll-behavior: auto`.",
    ],
  },
  {
    id: "responsive",
    number: 9,
    title: "Responsive and touch",
    summary: "Eliminate horizontal overflow and `100vw`, use `100svh`/`100dvh` and safe areas, and enforce `16px` inputs and `40px` targets.",
    rules: ["spacing", "antipatterns"],
    checks: [
      "Test narrow mobile widths (`320–375px`) and wide monitors (`1920px+`) for horizontal page scroll, `100vw` (`w-screen`) scrollbar shifts, rigid widths `> 320px`, or missing `min-width: 0` on flex/grid children.",
      "Check for `100vh` clipping under mobile browser bars, `100dvh` causing mid-scroll reflow on static hero sections (where `100svh` belongs), missing `viewport-fit=cover` / `env(safe-area-inset-*)` on fixed chrome, missing `interactive-widget=resizes-content` on bottom-pinned composers, and sticky headers starving short screens.",
      "Check touch hit areas (`< 40×40px`), `touch-action: manipulation` on controls, `touch-action: pan-y` on horizontal carousels, mobile input font sizes (`< 16px` triggers mobile browser focus zoom), and `maximum-scale=1` / `user-scalable=no` zoom locks.",
      "Check for sticky `:hover` styles on touch devices (missing `@media (hover: hover) and (pointer: fine)`), long-press text callouts on buttons, `user-select: none` mistakenly set on `body`, and actions hidden behind hover alone.",
    ],
    fixes: [
      "Replace `100vw` with `100%`, wrap wide tables and `<pre>` blocks in `overflow-x: auto` containers, switch rigid tracks to `minmax(0, 1fr)`, and add `min-width: 0` + `overflow-wrap: anywhere` for long identifiers.",
      "Use `100svh` on static page sections and `100dvh` on dynamic full-screen overlays/sheets, pad fixed edges with `env(safe-area-inset-*)` (`viewport-fit=cover`), raise mobile form inputs to `>= 16px`, set `touch-action: manipulation` + control-only `user-select: none`, and expand compact touch targets to `>= 40×40px` via `::after` hit areas.",
      "Gate hover effects behind `@media (hover: hover) and (pointer: fine)` and expose hover-only actions on touch and keyboard.",
    ],
  },
  {
    id: "copy",
    number: 10,
    title: "Copy and microcopy",
    summary: "Delete unnecessary helper text, replace slogans and vague labels with literal verbs, and fix counts, dates and error text.",
    rules: ["copy", "states"],
    checks: [
      "Hunt for text the user does not need to act: redundant helper sublabels explaining self-evident inputs or buttons, chatty welcome-back banners, cute slogans where plain literal labels belong ('Your files, finally free' vs 'Files'), repeated facts on the same page, inline `word · word` / `a | b` character separators used instead of layout spacing, decorative `¶`/`§` glyphs, echoed all-caps eyebrows, or `01 / 02 / 03` filler numbering.",
      "Check buttons, menus, and confirmation dialogs for vague labels ('OK', 'Submit', 'Yes', 'Confirm', 'Let’s go!', 'Click here'), verb drift across a flow ('Publish' button → 'Success!' toast), or inconsistent terms for the same concept across views.",
      "Check error messages, empty states, and pending indicators for raw status codes, leaked internal schema/codebase jargon, apologies or cute filler ('Oops!'), generic 'Loading...', leftover 'Lorem ipsum', invented placeholder metrics ('10,000+ happy users'), or AI-slop clichés ('seamless', 'supercharge', 'elevate', 'It’s not just X, it’s Y').",
      "Check count and date strings for `1 items` pluralization bugs, hardcoded number/date separators instead of `Intl`, `'0 seconds ago'` / raw `1970-01-01` timestamps, mixed Title Case vs sentence case, straight quotes/apostrophes, or ASCII `...` in UI prose.",
    ],
    fixes: [
      "Delete unnecessary sublabels, chatty greetings, echoed eyebrows, decorative `01 / 02` numbers, and unactionable row sub-copy (moving helpful secondary hints like 'CSV for spreadsheets, PDF for printing' into an accessible tooltip); use one plain, literal term per concept and replace `word · word` separators with clean layout spacing.",
      "Use specific verb+noun labels ('Save changes', 'Delete API key', 'Upload files') that keep the same verb through pending and completed states ('Publish' → 'Publishing…' → 'Published'), with safe default focus on destructive confirmations, and strip leaked backend jargon or placeholder 'Lorem ipsum'.",
      "Rewrite errors to state what failed and how to fix it without apologizing, name the active work in pending states ('Saving…', 'Searching…'), format counts, currencies, and timestamps cleanly via `Intl.NumberFormat` / `Intl.DateTimeFormat` / `Intl.RelativeTimeFormat` (`0` / `1` / `n`), and standardize on sentence case and real typographic punctuation (`’`, `“`, `”`, `…`, `–`, `×`, non-breaking spaces in `10\u00A0MB` / `⌘\u00A0K`).",
    ],
  },
  {
    id: "consistency",
    number: 11,
    title: "Consistency and cleanup",
    summary: "Critique every screen, strip remaining noise and dead plumbing, and verify geometry, CLS, motion and worst-case stress data.",
    rules: ["surfaces", "antipatterns", "checklist"],
    checks: [
      "Adversarial second-pass audit ('critique the screen, then delete more') across every file in your Step 1 ledger: re-verify single-primary-CTA hierarchy, exception-only badges, zero colored left accent stripes/glows/nested borders, three-tier text contrast, concentric nested border-radii (`inner = outer - inset`), equal 3-sided insets on inner chips/buttons/`<kbd>`, uniform sibling card/row paddings, full-row clickability with pre-hover cues, right-aligned numeric table columns, strict monospace restraint, exact row control heights (`width === height` on icon buttons), and zero remaining box-in-a-box double containers or nested modals.",
      "Check icon stroke weights, optical sizing beside text, `flex-shrink: 0`, mixed or emoji/sparkle icon sets, doubled `1px` border seams, and `overflow: hidden` clipping shadows, diacritics, or focus rings.",
      "Hunt for affordance lies, redundant UI, and zombie code: duplicate links or CTAs shown twice in the same view, leftover helper sublabels, orphaned props/CSS/state left behind after removing clutter, hover/pointer/scale styles on static cards or images, `title` attributes hiding required info, dead-end sub-pages without Back/breadcrumb navigation, or links indistinguishable from prose.",
      "Interrupt every animation mid-flight (5× rapid clicks, `Escape` at 30% open, window resize, theme toggle, `prefers-reduced-motion: reduce`), batch-run `audit_code({ files })` (or `npx github:cortez/uipolish`) across all UI files to confirm zero static findings remain, and stress-test against the adversarial edge-case matrix (compound/diacritic/CJK/RTL names, grapheme-safe ZWJ emoji initials, 60-char unbroken emails/URLs, 30-char compounds, `0`/`1`/`$12,345,678.90`/`NaN` guards, 12+ tags, 404 avatars, `4000×200` panoramas, `z-index: 9999` sprawl, dead CSS).",
    ],
    fixes: [
      "Fix every remaining `HIGH`, `MEDIUM`, and `LOW` craft defect uncovered in the second pass—never leave smaller concentric radius, padding, height-parity, UX flow, or CLS glitches unaddressed.",
      "Delete remaining non-essential UI noise along with any obsolete props, handlers, and zombie CSS left behind; strip false hover/scale affordances from static elements; harden containers and formatters against every worst-case stress fixture; replace `z-index: 9999` with a clean layer scale; and verify every item in `get_rules(\"checklist\")` is a firm yes.",
    ],
  },
  {
    id: "report",
    number: 12,
    title: "Report",
    summary: "Verify live rendered views and project checks, fix any final regressions, and summarize changes cleanly.",
    rules: ["checklist"],
    checks: [
      "Run project verification checks (typecheck, lint, tests, build).",
      "Whenever a local dev server or browser tool is available, inspect rendered views at `1440px` desktop and `375px` mobile: check computed `borderRadius` vs `padding` on nested containers, sibling control `offsetHeight`, horizontal overflow (`scrollWidth <= clientWidth`), light/dark themes, `200%` zoom, keyboard Tab flow, and `PerformanceObserver` `layout-shift` entries across load and key interactions.",
      "Confirm zero regressions in brand identity, visual hierarchy, dark mode, mobile layout, animation interruptibility, or keyboard flows—fixing anything spotted before reporting.",
    ],
    fixes: [
      "Return a tight, scannable final report (bullet points, one line per item, no step-by-step recap; omit empty sections) and state clearly which checks ran (live browser + build vs static + build).",
    ],
  },
] as const;

export const STEP_IDS = POLISH_STEPS.map((s) => s.id);

const FRAMEWORK_NOTES: Record<Framework, string> = {
  react:
    "Stack note (React): Work inside the project's existing components, hooks, styling setup, and visual language. Consolidate duplicate primitives into canonical shared components first, guard measured indicators with `ResizeObserver` + post-mount `data-animate` (never flying from `0, 0` on load), and suppress initial mount animations (`initial={false}`) on stateful icons, tabs, and toggles.",
  next:
    "Stack note (Next.js): Keep Server Components on the server (only add `'use client'` at interactive leaves), preserve `next/image` dimensions/`sizes` (sizing parents of `fill` images) and `next/font` zero-CLS fallbacks, sync filter/tab state safely to URL search params, avoid `if (!mounted) return null` hydration shifts, and edit inside the project's existing styling conventions.",
  vue:
    "Stack note (Vue): Edit directly in `.vue` SFCs, `<style scoped>` / existing CSS, and Vue `<Transition>` idioms (skipping appear animations on default states). Consolidate duplicate primitives natively in Vue and apply the universal craft rules directly.",
  svelte:
    "Stack note (Svelte): Edit directly in `.svelte` components, scoped styles, and CSS/Svelte transitions (honoring `prefers-reduced-motion` and avoiding initial-mount jumps). Consolidate duplicate primitives natively in Svelte.",
  astro:
    "Stack note (Astro): Keep `.astro` components zero-JS by default, hydrate interactive islands sparingly, scope styles cleanly, and preserve zero-CLS media sizing, view-transition, and reduced-motion hygiene.",
  remix:
    "Stack note (Remix / React Router): Leverage progressive form actions, optimistic/pending navigation states (`useNavigation` / `useFetcher` with ~300ms busy delay and `1 / 1` grid-stacked button labels), URL search-param state, and preserved user form inputs across action errors.",
  solid:
    "Stack note (SolidJS): Preserve fine-grained reactivity (never destructure props), consolidate shared primitives cleanly, and prefer interruptible CSS transitions on compositor properties.",
  angular:
    "Stack note (Angular): Edit within existing standalone/module components, host bindings, CDK accessibility primitives (`FocusTrap`, `Overlay`), and component styles without introducing parallel styling systems.",
  html:
    "Stack note (HTML/CSS): Edit semantic HTML and modern native CSS directly (`<dialog>`, `:focus-visible`, `@starting-style`, `grid-template-rows: 0fr → 1fr`, CSS custom properties, `light-dark()`, `@media (hover: hover)`). Consolidate duplicate rules cleanly without adding a framework.",
  tailwind:
    "Stack note (Tailwind CSS): Express fixes in the project's Tailwind theme tokens (`@theme` / `tailwind.config`) and utilities (`gap-*`, `min-w-0`, `resize-none`, `focus-visible:*`, `motion-reduce:*`, `tabular-nums`, `text-balance`, `text-pretty`, `min-h-svh`, `h-dvh`, `starting:*`), checking exact concentric radius steps (`rounded-2xl p-2` → `rounded-lg`), `1:1` icon buttons (`size-9`), and 3-sided insets (`pe-1.5` for `h-6` chip inside `h-9` bar). Do not fight Tailwind with ad-hoc stylesheets.",
  other:
    "Stack note: Match the project's existing framework, component patterns, and styling conventions. Consolidate duplicate primitives natively and apply the universal craft rules directly.",
};

const SURFACE_NOTES: Record<Exclude<Surface, "ai-app">, string> = {
  marketing:
    "Surface focus (marketing): Prioritize hero hierarchy (one unmistakable primary CTA), `100svh` stability, vertical section rhythm, concentric card/media framing, readable prose measure (~65ch), crisp above-the-fold legibility without `opacity: 0` traps, one-shot scroll reveals, neutral outlines on product screenshots, and clear CTA contrast.",
  dashboard:
    "Surface focus (dashboard): Prioritize one primary action per header, three-tier text contrast, pixel-exact control heights across toolbars/filter bars (`1:1` icon buttons, 3-sided `<kbd>` insets), right-aligned `tabular-nums` numeric table columns with opaque sticky headers, concentric card/panel radii, zero filter/sort CLS (`keepPreviousData`), URL-synced filters/search with clear/`Escape`, sliding segmented/tab pills, structured empty states, instant keyboard shortcuts, and dark-mode parity.",
  saas:
    "Surface focus (SaaS): Prioritize clear page/modal action hierarchy, right control selection (switches vs checkboxes, segmented controls for 2–4 options), concentric modal/popover/card geometry with bounded scrollable modal bodies, zero-CLS mutations (`1 / 1` grid-stacked buttons, floating modal autocompletes, reserved inline error slots), smooth `grid-template-rows` disclosures, origin-aware menus, tooltip warmup, non-dead-end wayfinding, and non-stranding error recovery.",
  ecommerce:
    "Surface focus (e-commerce): Prioritize reserved `aspect-ratio` and neutral inner outlines on product media (zero load CLS), concentric card/thumbnail radii, `tabular-nums` on prices/totals, `>= 40×40px` touch targets and `inputMode`/`autocomplete` in checkout forms, actionable validation errors, and instant add-to-cart feedback.",
  "mobile-web":
    "Surface focus (mobile web): Prioritize `100svh`/`100dvh` (never `100vh` or `100vw`), `viewport-fit=cover` + `env(safe-area-inset-*)` on fixed chrome, concentric bottom-sheet corners, `>= 40×40px` touch targets, `>= 16px` inputs with mobile `inputMode`, zero horizontal scroll at `375px`, `@media (hover: hover)`, and `overscroll-behavior: contain`.",
  "internal-tool":
    "Surface focus (internal tool): Prioritize keyboard speed (`0ms` on command palettes and shortcut actions), right-aligned tabular numeric columns, trimmed/clearable search, strict control-height and padding consistency across dense toolbars/tables, zero filter/hydration/action CLS, non-stranding error fallbacks, and crisp focus indicators.",
  other:
    "Surface focus: Apply the polish pass evenly across shared primitives and every route, modal, form, and table in scope.",
};

const AI_APP_SECTION = `## AI interface checks (\`surface: "ai-app"\`)

Run these additional checks alongside steps 6 (States), 7 (Accessibility) and 8 (Motion):

- **Streaming & layout stability**: Reserve container height before tokens arrive so content below never jumps while text streams. Auto-scroll should follow new output only while the reader is at the bottom; once they scroll up, hold position and show a clear "Jump to latest" control.
- **Agent states & tool steps**: Distinguish thinking/reasoning, running tool calls, paused, completed and failed states with clear labels and consistent status colors (accent for active work, success for done, danger for failed). Collapse finished reasoning/tool traces smoothly (\`grid-template-rows: 0fr → 1fr\`) while letting users inspect raw input/output on demand.
- **Approvals & human-in-the-loop**: Before high-impact tool actions, show what the agent intends to do, the exact diff or parameters, and specific Approve / Edit / Reject controls with safe default focus.
- **Stop, retry & regenerate**: Keep Stop immediately reachable in the composer during generation, allow retrying failed turns or individual failed tool steps without losing user input, and keep branch/version switching stable when regenerating replies.
- **Prompt composer & limits**: Keep Send/Stop in a steady slot (zero button jumping, \`resize: none\` auto-growing textarea with concentric toolbar inset), support \`Cmd/Ctrl+Enter\` or \`Enter\` conventions cleanly, handle pasted content/attachments with clear removal and error feedback, and surface context/usage limits before the user hits a wall.
- **Code blocks & diffs**: Verify syntax contrast in both light and dark themes, contained horizontal scrolling (\`overflow-x: auto\` with keyboard access), width-locked Copy (\`1 / 1\` grid cell + blur-crossfade Check icon + \`role="status"\`), and zero flicker while streaming.`;

export type PolishArgs = {
  scope?: string;
  paths?: string[];
  framework?: Framework;
  surface?: Surface;
  focus?: string[];
  mode?: PolishMode;
};

const STEP_MAP = new Map<string, PolishStep>(POLISH_STEPS.map((s) => [s.id, s]));

function normalizeArgs(raw: Record<string, unknown> = {}): {
  scope: string;
  paths: string[];
  framework?: Framework;
  surface?: Surface;
  focus: string[];
  invalidFocus: string[];
  mode: PolishMode;
} {
  const scope = typeof raw.scope === "string" && raw.scope.trim() ? raw.scope.trim() : "whole app";
  const paths = Array.isArray(raw.paths)
    ? raw.paths.filter((p): p is string => typeof p === "string" && p.trim().length > 0).map((p) => p.trim())
    : [];
  const framework =
    typeof raw.framework === "string" && (FRAMEWORKS as readonly string[]).includes(raw.framework)
      ? (raw.framework as Framework)
      : undefined;
  const surface =
    typeof raw.surface === "string" && (SURFACES as readonly string[]).includes(raw.surface)
      ? (raw.surface as Surface)
      : undefined;
  const rawFocus = Array.isArray(raw.focus)
    ? [...new Set(raw.focus.filter((f): f is string => typeof f === "string" && f.trim().length > 0).map((f) => f.trim().toLowerCase()))]
    : [];
  const focus = rawFocus.filter((id) => STEP_MAP.has(id));
  const invalidFocus = rawFocus.filter((id) => !STEP_MAP.has(id));
  const mode: PolishMode =
    typeof raw.mode === "string" && (MODES as readonly string[]).includes(raw.mode)
      ? (raw.mode as PolishMode)
      : "fix";
  return { scope, paths, framework, surface, focus, invalidFocus, mode };
}

function renderStep(step: PolishStep, mode: PolishMode): string {
  const ruleRefs = step.rules.map((r) => `\`get_rules("${r}")\``).join(", ");
  return [
    `### ${step.number}. ${step.title} (\`${step.id}\`)`,
    `Load rules: ${ruleRefs}`,
    "",
    "**Check:**",
    ...step.checks.map((c) => `- ${c}`),
    "",
    mode === "review" ? "**Recommend when violated:**" : "**Fix:**",
    ...step.fixes.map((f) => `- ${f}`),
  ].join("\n");
}

function renderPolishPass(args: ReturnType<typeof normalizeArgs>): string {
  const isReview = args.mode === "review";
  const selectedSteps = args.focus.length
    ? POLISH_STEPS.filter((s) => args.focus.includes(s.id))
    : isReview
      ? POLISH_STEPS.filter((s) => s.id !== "report")
      : [...POLISH_STEPS];

  const out: string[] = [
    isReview ? "# UI Polish review" : "# UI Polish pass",
    "",
    isReview
      ? "Run a read-only, severity-ranked UI and UX craft audit across every route and component in scope: inspect visual hierarchy, primitive consistency, concentric radii, padding and 3-sided insets, typography, contrast, form/table/search UX, load/interaction CLS, accessibility, fail-safe motion, responsive layout and copy without modifying source files, and return an actionable findings table."
      : "Run a complete, single-run UI and UX craft sweep: polish canonical shared primitives first, then walk every route, modal, form, table, and state in scope—clarifying visual hierarchy and UX flows, consolidating duplicated primitives, aligning concentric radii and paddings to the pixel, eliminating load and post-interaction CLS, elevating flat controls with lightweight fail-safe motion, verifying with an adversarial second-pass review, and finishing with a concise report strictly inside the project's brand and design system.",
    "",
    "## Target & ground rules",
    `- **Scope:** ${args.scope}`,
    ...(isReview ? [`- **Mode:** review (read-only audit; do not edit source files)`] : []),
    ...(args.paths.length ? [`- **Paths:** ${args.paths.map((p) => `\`${p}\``).join(", ")}`] : []),
    ...(args.framework ? [`- **Framework:** ${args.framework}`] : []),
    ...(args.surface ? [`- **Surface:** ${args.surface}`] : []),
    ...(args.focus.length ? [`- **Focused steps:** ${args.focus.join(", ")}`] : []),
    ...(args.invalidFocus.length
      ? [`- **Ignored unknown focus ids:** ${args.invalidFocus.join(", ")} (valid: ${STEP_IDS.join(", ")})`]
      : []),
    "- **Preserve the project's design system:** Keep the project's own brand colors, font families, corner-radius personality (sharp, rounded, or pill), borders/shadows, and component library. Fix UI/UX defects and elevate existing primitives rather than imposing a rival aesthetic.",
    ...(isReview
      ? []
      : [
          "- **Complete the entire pass in one autonomous run:** Upgrade global CSS and shared UI primitives first for maximum leverage, then polish every route, modal, form, table, and empty/error view in your Step 1 ledger end-to-end. Never stop after 1–2 sample files to ask permission to continue.",
        ]),
    "- **Read every component—never grep-and-bail:** Build a complete component/route ledger in step 1 and read the actual markup and styles of every view, modal, toolbar, form, table, card, and shared primitive in scope. Regex greps alone miss competing CTAs, wrong form controls, pinched nested radii, lopsided 3-sided insets, uneven paddings, control-height drift, double containers, and post-click CLS.",
    isReview
      ? "- **Cite exact evidence (including UX & micro-geometry):** Every finding must cite `path/to/file:line`, show concrete Before and After values/code in the project's stack (with exact pixel math for concentric radii and insets), consolidate repeated systemic issues into one row, and include `LOW`/`MEDIUM` visual and UX craft defects rather than filtering them out."
      : "- **Consolidate natively & never ship broken motion:** Unify one-off controls and double containers into the project's canonical components without breaking public props or routing. Any added micro-animation (sliding tab pill, disclosure, popover, icon swap) must pass the Zero-Broken-Motion Contract: zero mount flash or `(0, 0)` fly-in, live `ResizeObserver` sync, smooth rapid-click interruption, legible mid-slide text contrast, zero CLS, and `prefers-reduced-motion` support.",
    "- **Use all referenced craft rules (never skip `surfaces` or `details`):** If rule references are not already bundled below, call `get_rules` with `topics: [...]` to load the rule files for the active steps (`foundations`, `spacing`, `surfaces`, `typography`, `states`, `accessibility`, `motion`, `details`, `copy`, `antipatterns`, `checklist`).",
    isReview
      ? "- **Severity scale:** `HIGH` blocks users, breaks keyboard/touch/theme usability, leaves inputs unlabeled, causes load or post-click CLS, or ships visibly broken motion; `MEDIUM` hurts visual hierarchy, UX control clarity, primitive consistency, or pinched nested geometry; `LOW` is finer padding, optical alignment, or typographic polish."
      : "- **Mandatory two-pass review gate before reporting:** Never stop after your first batch of edits. In step 11, re-audit every route and component in your ledger with an adversarial `mode: \"review\"` eye (and inspect live rendered DOM at `1440px` + `375px` in light & dark themes whenever a dev server or browser tool is available), fix every remaining `HIGH`, `MEDIUM`, and `LOW` detail you catch, and only then report.",
    "",
    args.framework
      ? FRAMEWORK_NOTES[args.framework]
      : "Stack note: Detect the project's framework, component library, and styling system in step 1 and work natively inside it, preserving its visual identity.",
    ...(args.surface && args.surface !== "ai-app" ? ["", SURFACE_NOTES[args.surface]] : []),
    "",
    isReview ? "## Ordered review checks" : "## Ordered polish steps",
    "",
    ...selectedSteps.flatMap((step, i) => {
      const blocks = [renderStep(step, args.mode), ""];
      if (args.surface === "ai-app" && step.id !== "report" && selectedSteps[i + 1]?.id === "report") {
        blocks.push(AI_APP_SECTION, "");
      }
      return blocks;
    }),
  ];

  if (args.surface === "ai-app" && !selectedSteps.some((s) => s.id === "report")) {
    out.push(AI_APP_SECTION, "");
  }

  if (isReview) {
    out.push(
      "## Review output format",
      "",
      "Present findings grouped by area in one scannable Markdown table (omit areas with zero findings), ordered `HIGH` → `MEDIUM` → `LOW` (include `MEDIUM`/`LOW` concentric radius, padding, height-parity, and motion findings alongside `HIGH` defects):",
      "",
      "| Severity | Location | Before | After | Why |",
      "| --- | --- | --- | --- | --- |",
      "| `HIGH` / `MEDIUM` / `LOW` | `path/to/file:line` | Current code or value | Concrete replacement in the project's stack | Violated craft principle and user impact |",
      "",
      "End with:",
      "1. **Verification** — checks run (live viewport widths, computed geometry/CLS observer, themes, keyboard flow, or static inspection limits).",
      "2. **Verdict** — `Block` if any `HIGH` finding remains, `Needs changes` if only `MEDIUM`/`LOW` remain, or `Approve` when zero actionable findings remain.",
    );
  } else {
    out.push(
      "## Final report format",
      "",
      "Keep the final report short and scannable: one-line bullets, no step-by-step recap, no repeating unchanged rules, and omit any section that has nothing to report:",
      "1. **Changed** — key consolidations, geometry/CLS fixes, and micro-motion upgrades made (brief bullets with file paths, grouped by area rather than all 12 steps).",
      "2. **Left for you** — only if needed: open product/copy/brand decisions or items blocked on external services.",
      "3. **Checks** — one line stating exactly what ran and passed (e.g. typecheck, lint, tests, build, static scan, plus live `1440px`/`375px` browser DOM & CLS verification or static-only note).",
    );
  }

  return out.join("\n").trimEnd() + "\n";
}

// Module-level memoization (bounded so arbitrary scope/paths cannot grow memory).
const CACHE_LIMIT = 128;
const cache = new Map<string, string>();
const DEFAULT_KEY = JSON.stringify(normalizeArgs({}));
const DEFAULT_PASS = renderPolishPass(normalizeArgs({}));
cache.set(DEFAULT_KEY, DEFAULT_PASS);

/** Deterministic, zero-I/O polish pass markdown for the given arguments. */
export function buildPolishPass(raw: Record<string, unknown> = {}): string {
  const norm = normalizeArgs(raw);
  const key = JSON.stringify(norm);
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const result = renderPolishPass(norm);
  if (cache.size >= CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest && oldest !== DEFAULT_KEY) cache.delete(oldest);
  }
  cache.set(key, result);
  return result;
}

/** Deduplicated rule topics referenced by the active steps of a polish pass. */
export function activeRuleTopicsForPass(raw: Record<string, unknown> = {}): string[] {
  const norm = normalizeArgs(raw);
  const selectedSteps = norm.focus.length
    ? POLISH_STEPS.filter((s) => norm.focus.includes(s.id))
    : norm.mode === "review"
      ? POLISH_STEPS.filter((s) => s.id !== "report")
      : [...POLISH_STEPS];
  return [...new Set(selectedSteps.flatMap((s) => s.rules))];
}

/** Static default polish pass for docs, llms.txt and the agent skill. */
export const DEFAULT_POLISH_PASS = DEFAULT_PASS;
