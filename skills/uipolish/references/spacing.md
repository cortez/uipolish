# Spacing & layout

Goal: spacing that communicates structure before a word is read, crisp shared
edges, optical balance, and layouts that hold together from `375px` mobile
screens to wide monitors with zero horizontal overflow.

## 1. Spacing scale & grouping hierarchy

- **Snap to one scale:** use the project's spacing tokens (typically 4px/8px
  steps: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`). Replace arbitrary literals
  (`13px`, `17px`, `22px`, `28px`, `mt-[19px]`) with scale steps.
- **Grouping ratio (inner <= half outer):** space *inside* a group must be at
  most half the space *between* groups, or everything reads as flat noise:
  - Label → field (`4–8px`) < field → field (`16–24px`) < section → section (`48–64px`).
  - Title → subtitle (`4–8px`) < header → body (`16–24px`).
- **Group with space before lines:** rely on whitespace first, subtle surface
  fills second, and divider lines last. Never stack heavy borders and large
  margins on the same list or form sections.
- **Parent owns the rhythm:** use flex/grid `gap` on the container rather than
  per-child `margin-top` / `margin-bottom` leaks.
- **Prose headings attach forward:** in documentation and articles, space
  *before* a heading should be `2–3×` the space *after* it so the heading binds
  visually to the section it introduces.

## 2. Alignment, optical balance & control geometry

- **Share clean edges:** headings, body copy, cards, and form fields in a column
  must share one crisp leading edge. Prefer logical properties (`padding-inline`,
  `margin-inline-start`, `inset-inline-end`) so layouts mirror cleanly in RTL.
- **Optical over geometric alignment:**
  - In pill or rounded buttons with a leading icon, reduce leading inline
    padding by `2–4px` relative to trailing inline padding (e.g. `16px` start,
    `20px` end) so the icon and text look balanced inside the curve.
  - Nudge asymmetric glyphs (play triangles `+1px` inline, directional chevrons)
    toward their visual center of mass.
  - Align avatars, icons, and checkboxes beside multi-line text to the first
    line (`align-items: flex-start` with optical top offset) rather than the
    vertical midpoint of a tall block.
- **Equal heights in shared rows:** buttons, inputs, selects, and segmented
  controls sharing a toolbar or form row must share one exact height (`32px`,
  `36px`, `40px`, or `44px` on the project's scale).
- **Uniform card insets:** keep card padding consistent across top, bottom, and
  sides unless an intentional header/footer bar spans full-bleed.

## 3. Adaptive breakpoints & progressive disclosure

- **Break on content, not arbitrary presets:** hold a multi-column layout until
  the content genuinely crowds, then collapse cleanly. Prefer `@container`
  queries for reusable cards and panels that appear in both narrow sidebars and
  wide canvases.
- **Hint at scrollable content:** horizontal carousels, chip strips, and overflow
  tabs must peek the next item (`16–32px`) or show a subtle edge cue so hidden
  items are discoverable; set `touch-action: pan-x` / `overscroll-behavior-x: contain`
  where appropriate without blocking vertical page scroll.

## 4. Responsive & mobile-native polish

- **Zero horizontal page scroll at `375px`:**
  - Use fluid grid tracks (`minmax(0, 1fr)`) instead of bare `1fr` or fixed
    widths wider than `320px`.
  - Add `min-width: 0` on flex/grid children holding long strings, emails, URLs,
    or code, plus `overflow-wrap: anywhere` on user-supplied identifiers.
  - Contain wide tables and `<pre>` code blocks inside their own
    `overflow-x: auto` wrapper.
- **Viewport height & safe areas:**
  - Use `100dvh` (or `100svh` for stable initial heroes) instead of `100vh` so
    mobile browser toolbars never clip bottom actions or composers.
  - Ensure `<meta name="viewport">` includes `viewport-fit=cover` when fixed
    bottom bars, drawers, or floating actions sit near screen edges, and pad
    them with `max(16px, env(safe-area-inset-bottom))`.
- **Touch targets & hover gating:**
  - Keep touch hit areas `>= 40×40px` with `>= 8px` clearance between adjacent
    destructive or primary targets.
  - Gate all hover-only fills, underlines, and reveals behind
    `@media (hover: hover)` so tapped controls never stick in a hovered state on
    phones.
  - Never hide required actions (edit, copy, delete, menu) behind hover alone.
- **Sticky restraint:** keep sticky chrome compact, and unstick non-essential
  headers or sidebars on short or narrow viewports where they starve content.
