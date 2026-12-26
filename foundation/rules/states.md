# States & layout stability (Zero CLS)

Goal: every screen and control has a calm, rock-steady answer for loading,
empty, error, disabled, and success states, with zero Cumulative Layout Shift
(CLS) on initial load, hydration, data arrival, or user interaction.

## 1. Load, hydration & media stability (Zero load CLS)

Make every element's final box dimensions known before fonts, images, scripts,
or async responses arrive:

- **Fonts:** keep `font-display: swap` (or `optional` on app shells) paired with
  metric-matched fallback `@font-face` overrides (`size-adjust`, `ascent-override`,
  `descent-override`, or framework helpers like `next/font`) so headings and
  controls never reflow when webfonts load.
- **Images, SVGs, video & avatars:**
  - Set explicit intrinsic `width` and `height` attributes (or `aspect-ratio`)
    on every `<img>`, `<video>`, `<iframe>`, and inline `<svg>` (un-sized inline
    SVGs briefly render at `300×150` before CSS loads).
  - Size the **avatar wrapper** (not just the `<img>`), so fallback initials and
    loaded photos occupy the exact same box.
  - Ensure `next/image` with `fill` always sits inside a parent with explicit
    dimensions or `aspect-ratio`.
- **One layout-matched skeleton & stable async lists:**
  - Use **one unified skeleton** that mirrors the exact loaded layout geometry
    (e.g. avatar + two text bars for a message list, never a generic 2×2 card
    grid skeleton that morphs into list rows), **never chain sequential loading
    skeletons**, and **never flash an empty state** (`"No messages yet"`) while
    initial data is still loading.
  - Size text skeleton rows to the full **`line-height`** box (not `font-size`,
    which is 4–8px shorter per line and jumps when real text swaps in), or
    render the real component in a skeleton state (`<Row loading />`).
  - Keep previous list/table data mounted while filtering, sorting, or
    paginating (`keepPreviousData` / subtle pending dim) instead of collapsing
    the container to a tiny spinner and popping back.
  - Use `table-layout: fixed` with explicit column widths and `tabular-nums` on
    data tables so columns never reflow as rows stream or sort.
- **SSR & hydration parity:**
  - Never write `if (!mounted) return null` on layout-occupying UI; render a
    server-safe shell of the exact final dimensions.
  - Resolve theme (`<head>` pre-paint inline script), sidebar collapsed state
    (cookie, not `localStorage`), and responsive visibility (CSS media queries,
    never JS `useMediaQuery` layout swaps) before first paint, and avoid
    `Date.now()` / locale mismatches between server and client HTML.
- **Scrollbars & top banners:** set `scrollbar-gutter: stable` on `html` (and
  compensate fixed headers if a modal locks `body` scroll) so opening dialogs or
  loading long lists never shifts the page sideways by ~15px. Render cookie,
  version, or status banners on the server or as fixed overlays—never inject
  them into document flow above the user after paint.

## 2. Interaction & state stability (Zero post-click CLS)

The most frustrating layout shifts happen *after* load, right as the user types
or clicks:

- **No flicker under ~300ms:** wait `~300ms` before showing a busy indicator;
  once shown, hold it for at least `400ms` so fast actions never flash.
- **Lock button width while busy or swapping labels:** never let a button resize
  when `"Save changes"` swaps to a spinner or `"Copy"` swaps to `"Copied"`.
  Stack every label/spinner state in one CSS grid cell (`display: inline-grid`;
  children `grid-area: 1 / 1`; inactive children `visibility: hidden`, never
  `display: none`), lock submission with `aria-busy="true"`, and unlock on error.
- **Reserve conditional controls, counts & status slots:**
  - Never insert a `"Continue"` button, `"Saved"` badge, character counter, or
    inline validation error into tight flow in a way that jumps inputs or
    submit buttons while typing. Reserve the line height, place status inside
    the button/slot, or anchor growth where nothing shifts (`min-width` in `ch`
    or trailing end of a row).
  - Inside modals, cards, and popovers, render autocomplete suggestions,
    datepickers, and dropdown menus as **floating overlays** (`position: absolute`
    or portaled) rather than in-flow blocks that violently resize the modal on
    every keystroke.
- **Zero-shift hover, active & selection states:**
  - Never change `border-width` (`1px` → `2px`) on hover, focus, selection, or
    error; use `box-shadow` rings, `outline`, or a constant border width.
  - Never let bolding an active, selected, or hovered tab, nav link, or menu item
    push siblings sideways: keep `font-weight` constant across selected states
    (using color/pill fill) or reserve the bold width
    (`::after { content: attr(data-text); font-weight: 600; height: 0; overflow: hidden; visibility: hidden; display: block; }`).
  - Never move, lift (`translateY`), or scale static cards, table rows, or
    images on `:hover`.

## 3. Empty states & inapplicable sections

Never ship bare `"No data"`, `"0 results"`, or a stranded table header above
blank space—and never clutter a view with multiple passive empty boxes:

- **Hide optional sections that do not apply:** if a secondary widget has no
  data and no user action, hide it cleanly rather than rendering an empty card.
  Show an empty state with a CTA only where the user can add the missing data
  (or where an intentional feature/upgrade prompt shows clear product value).
- **First-run / true empty state:** concise title naming what lives here
  (`"No deployments yet"`), one short sentence stating what the user gets from
  it, and one primary action (`"Deploy project"`) when actionable (avoid
  redundant icon-inside-an-identical-icon clichés).
- **Search or filter empty state:** echo the active query (`No results for “…”`)
  and provide a one-click `"Clear filters"` reset button.

## 4. Control selection, form ergonomics, error recovery & disabled controls

- **Pick the right control for choice count & save model:**
  - Instant-apply boolean preference → `Switch` (`role="switch"`, applies immediately with subtle confirmation; never mix an auto-saving switch inside an explicit-Save form).
  - Form-submitted boolean → `Checkbox` (with continuous label hit area).
  - `2–4` mutually exclusive options → visible `Segmented control` or radio cards (1 click instead of a 2-click dropdown).
  - `5–12` options → `<select>` or menu; `13+` options → searchable combobox.
  - Rare or advanced fields → progressive disclosure (`grid-template-rows: 0fr → 1fr`) with sensible defaults pre-selected, and group `6+` form fields into logical single-column sections (`<fieldset>`/headings).
- **Search, filter & copy-field ergonomics:** trim leading/trailing whitespace on
  search/filter queries and identifiers (`"  acme "` matches `"acme"`), provide a
  one-click clear (`×`) button when non-empty plus `Escape` to clear without
  dropping focus, debounce network queries (`~150–250ms`) while keeping typing
  instant, and auto-select or offer one-click Copy on read-only URLs, tokens, and
  IDs.
- **Reward early, punish late:** validate on `blur` or `submit` (never nag on
  first-attempt keystrokes), then clear the error *immediately* on input once
  valid. On failed submit, move focus to the first invalid field.
- **Actionable, non-stranding errors:** wire inline errors via
  `aria-invalid="true"` + `aria-describedby`, state what failed and how to fix
  it in plain language, preserve every character the user typed, never block
  `onPaste`, and always provide an immediate `Retry` or manual fallback path so
  a failed async step never strands the user.
- **Composer shortcuts, unsaved work & disabled restraint:** support
  `Cmd/Ctrl+Enter` on multi-line composers; warn before closing or navigating
  away from dirty multi-field forms with unsaved edits; prefer enabled submit
  buttons with clear validation over silent disabled states, and when disabled,
  explain why visibly nearby.

## 5. URL state, wayfinding, optimistic feedback & destructive actions

- **URL as state, return wayfinding & scroll stability:** reflect active tabs,
  filters, search queries, sort order, pagination, and deep-linkable panels in
  URL query parameters so refresh, share, and browser Back/Forward work
  naturally. Mark the active route clearly (`aria-current="page"`), give every
  detail or sub-page an obvious return path (breadcrumb or `← Back` preserving
  previous filter/scroll state—never a dead-end view), and never insert async
  items above the reader's current scroll position without preserving `scrollTop`
  (`scrollTop += newScrollHeight - prevScrollHeight`) or offering a `"New items"`
  pill.
- **Sub-100ms acknowledgment, optimistic UI & toast restraint:** give every
  press instant `:active` feedback, and update high-certainty toggles, likes,
  reorders, and archives optimistically (reconciling on response, rolling back
  with an actionable error + `Undo` on failure). Skip toasts when inline context
  already confirms the action (`"Copied"` on the button, new row in the list);
  keep toasts as fixed overlays that pause timers while hovered or when
  `document.hidden` is true.
- **Destructive confirmations & live regions:** offer reversible `Undo` for
  low-risk removals to avoid confirmation fatigue; reserve modal confirmations
  for irreversible destructive actions, naming the exact target (`"Delete project"`,
  never `"OK"`), defaulting focus to `"Cancel"`, and announcing silent updates
  (`"Copied"`, `"Saved"`, result counts) in a mounted `role="status"` live region.
