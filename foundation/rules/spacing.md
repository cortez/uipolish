# Spacing & layout

Goal: spacing that communicates structure before a word is read, exact padding
and concentric inset geometry, crisp shared edges, uniform control heights, and
layouts that hold together from `375px` mobile screens to wide monitors with
zero horizontal overflow or layout shift.

## 1. Spacing scale, padding consistency & grouping hierarchy

- **Snap every gap and padding to one scale:** use the project's spacing tokens
  (typically 4px/8px steps: `4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64`). Replace
  arbitrary off-grid literals (`11px`, `13px`, `15px`, `17px`, `19px`, `22px`,
  `p-[13px]`, `gap-[15px]`) with clean scale steps.
- **Proximity, control co-location & grouping ratio (inner <= half outer):**
  related items sit close together, controls sit directly beside the region or
  list they modify, and space *inside* a group must be at most half the space
  *between* groups so sections breathe cleanly:
  - Label → field (`4–8px`) < field → field (`16–24px`) < section → section (`48–64px`).
  - Title → subtitle (`4–8px`) < header → body (`16–24px`).
- **One dominant anchor & above-the-fold clarity:** give each screen one clear
  dominant focal element and keep primary content above the fold on standard
  laptop viewports (`1280–1440×800`) rather than pushing real work below banner
  cards and vanity KPI tiles. Reuse the project's shared page container and use
  available container width for lists/tables before wrapping or truncating (cap
  reading prose and narrow standalone forms, not data views).
- **Consistent container padding tiers (no random one-offs):** sibling cards,
  list rows, panels, and modals across the app must reuse one deliberate padding
  tier (`16px`, `20px`, or `24px`) with uniform top, bottom, and inline insets—never
  mixing `p-3`, `p-5`, and `px-4 py-6` across equivalent surfaces.
- **Eliminate box-in-a-box nesting:** never wrap a bordered/padded card inside
  another bordered/padded container ("double containers") when whitespace, a
  single surface, or a subtle background tint carries the grouping cleanly.
- **Group with space before lines:** rely on whitespace first, subtle surface
  fills second, and divider lines last. Never stack heavy borders and large
  margins on the same list or form sections.
- **Parent owns the rhythm & single section alignment:** put padding and
  flex/grid `gap` on the parent container rather than per-child padding/margin
  leaks, and commit to one clean alignment axis per section.
- **Prose headings attach forward:** in documentation and articles, space
  *before* a heading should be `2–3×` the space *after* it so the heading binds
  visually to the section it introduces.

## 2. Padding ratios, 3-sided concentric insets & control parity

- **Equal 3-sided inset for inner buttons, chips & `<kbd>` hints:** whenever an
  input, search bar, pill, or toolbar row holds a trailing (or leading) button,
  badge, or `<kbd>` shortcut, its **top, bottom, and outer-edge inline gap must
  match**:
  - `inlineInset = (outerHeight - innerHeight) / 2`
  - Example: a `36px` (`h-9`) search trigger holding a `24px` (`h-6`) `<kbd>`
    has `6px` top and bottom clearance, so trailing inline padding must also be
    `6px` (`pe-1.5`), **not** `12px` (`px-3`), and its corner radius must be
    concentric (`innerRadius = max(0px, outerRadius - 6px)`, or `rounded-full`
    inside `rounded-full`).
- **Control padding & optical balance:**
  - Keep button and badge padding balanced (`~1 : 2` block-to-inline ratio, e.g.
    `8px 16px` or fixed height `36px`/`40px` with `12–16px` inline padding) so
    controls never look cramped or top-heavy.
  - When a button or pill has a leading (or trailing) icon, reduce inline
    padding on the icon side by `2–4px` relative to the text side (`12px` icon
    side, `16px` text side) so visual weight sits centered inside the corner.
  - Size **icon-only controls** (`...` menu, close, GitHub, theme, filter icon)
    as exact `1 : 1` squares or circles (`width === height`, `padding: 0`,
    `display: inline-grid; place-items: center`) matching the exact height of
    neighboring buttons.
  - Nudge asymmetric glyphs (play triangles `+1px` inline, directional chevrons)
    toward their visual center of mass, and align avatars, icons, and checkboxes
    beside multi-line text to the first line (`align-items: flex-start` with
    optical top offset).
- **Exact height parity in shared rows & grids:**
  - Every button, input, select, segmented control, switch pill, and icon
    button sharing a header, toolbar, or form row must share one exact pixel
    height (`32px`, `36px`, `40px`, or `44px`—verify `offsetHeight` matches to
    the pixel).
  - Cards sharing a multi-column grid row must align top and bottom edges
    (`align-items: stretch` / `height: 100%`) rather than ragged uneven heights.
- **Shared outer column edges & page header anatomy:** page headers, breadcrumbs,
  filter toolbars, and content cards/tables below them must align to the exact
  same left and right container edges. Structure page headers cleanly with title
  (+ optional one-line subtitle) on the start edge and primary CTA + grouped
  secondary controls on the end edge. Prefer logical properties (`padding-inline`,
  `margin-inline-start`, `inset-inline-end`) so RTL mirrors cleanly.
- **Full-row click targets & data table scannability:**
  - In navigable lists and tables (orders, records, messages, settings items),
    make the **entire row clickable** (using a static row container with a
    stretched primary `<a href>` `::after { inset: 0 }` and `z-index: 1` on any
    secondary buttons) rather than forcing users to aim at a tiny `"View"` link
    on the far edge—and show a visible **pre-hover cue** (such as a quiet
    trailing chevron `›`) so touch and first-time users see it opens before
    hovering.
  - Left-align text, names, and status columns; **right-align numeric, currency,
    percentage, and duration columns** (matching `<th>` and `<td>` alignment with
    `font-variant-numeric: tabular-nums`) so magnitudes compare at a glance;
    center-align only compact single-icon or checkbox columns; keep sticky table
    headers opaque over scrolling rows; and never hide primary row actions behind
    hover-only triggers.

## 3. Adaptive breakpoints, bounded overlays & progressive disclosure

- **Break on content & respect real-world domain flow order:** hold a
  multi-column layout until the content genuinely crowds, then collapse cleanly.
  Prefer `@container` queries for reusable cards and panels, keep multi-field
  forms in a single scannable vertical column (pairing only naturally coupled
  short inputs like City + Postal code), and position summaries and totals in
  their natural decision order (e.g. checkout Order Total directly above `"Place order"`,
  never stranded above shipping inputs).
- **Bounded dialogs, drawers & zero nested modals:** cap modal/dialog height
  (`max-height: min(85dvh, 720px)`) with a scrollable body
  (`overflow-y: auto; overscroll-behavior: contain`) and pinned header/footer so
  growing forms or lists never push actions off-screen. **Never nest a modal
  inside another modal**—handle secondary picking inline (token/combobox input,
  expandable section, or single-dialog step swap) or promote multi-step workflows
  to a dedicated route or wide drawer.
- **Cap long secondary lists & hint at horizontal scroll:** show a concise
  summary batch first on long in-card or secondary lists and cap overflow behind
  an explicit `"Show more"` control. On horizontal carousels, chip strips, and
  overflow tabs, peek the next item (`16–32px`) or show a subtle edge cue,
  prefer native `scroll-snap-type: x mandatory` (`overscroll-behavior-x: contain`),
  set `touch-action: pan-y` on custom horizontal drag tracks, and keep scrollbars
  clean (`scrollbar-width: thin`) on inner scrollable panes.

## 4. Responsive & mobile-native polish

- **Zero horizontal page scroll down to `320–375px` (and never `100vw`):**
  - Never use `width: 100vw` (`w-screen`), which includes vertical scrollbar
    width and causes horizontal overflow or ~15px layout shifts; use `width: 100%`.
  - Use fluid grid tracks (`minmax(0, 1fr)`) instead of bare `1fr` or fixed
    widths wider than `320px`, and cap ultra-wide multi-column containers cleanly
    on `1920px+` monitors so content isn't stranded across empty chasms.
  - Add `min-width: 0` on flex/grid children holding long strings, emails, URLs,
    or code, plus `overflow-wrap: anywhere` on user-supplied identifiers.
  - Contain wide tables and `<pre>` code blocks inside their own
    `overflow-x: auto` wrapper.
- **Viewport height (`svh` vs `dvh`), virtual keyboards & safe areas:**
  - Never use `100vh` (clips bottom actions under mobile browser bars).
  - Use `100svh` (`min-h-svh`) for static page sections and heroes so mobile
    toolbar collapse does not resize and shift layout mid-scroll; use `100dvh`
    (`h-dvh`) for full-screen modals, sheets, and chat shells that track the
    live visual viewport (pairing `interactive-widget=resizes-content` on
    `<meta name="viewport">` when bottom-pinned composers must rise cleanly
    above mobile software keyboards).
  - Ensure `<meta name="viewport">` includes `viewport-fit=cover` when fixed
    headers, bottom bars, drawers, or toasts sit near screen edges, and pad them
    with `env(safe-area-inset-top, 0px)` / `max(16px, env(safe-area-inset-bottom, 0px))`
    (without `viewport-fit=cover`, `env()` evaluates to `0px`).
- **Touch targets & hover gating:**
  - Keep touch hit areas `>= 40×40px` (`44×44px` ideal) with `>= 8px` clearance
    between adjacent destructive or primary targets.
  - Gate all hover-only fills, underlines, and reveals behind
    `@media (hover: hover) and (pointer: fine)` so tapped controls never stick
    in a hovered state on phones, and never hide required actions behind hover
    alone.
- **Sticky restraint:** keep sticky chrome compact (never resize its in-flow
  height on scroll, which shifts content below—scale inner elements with
  `transform` if needed), set `scroll-padding-top` to match sticky header height,
  and unstick non-essential chrome on short or narrow viewports.
