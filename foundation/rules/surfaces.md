# Surfaces, color & contrast

Goal: clear visual separation, WCAG AA contrast in every theme, and restrained
elevation — working strictly inside the project's own palette, border style,
and corner language.

## 1. Contrast & color restraint

- **WCAG AA everywhere:** body text must meet `>= 4.5:1` contrast; large text,
  icons, placeholders, and essential UI borders must meet `>= 3:1` in every
  theme the project ships (light and dark).
- **Replace hardcoded colors:** hunt for raw `#fff`, `#000`, or light-only
  grays hardcoded in components and replace them with the project's semantic
  tokens (background, surface, foreground, muted, border, accent, danger).
- **Status color discipline:** keep one primary accent for emphasis/selected
  states, and reserve semantic status colors strictly for their meaning
  (success, warning, danger). Do not introduce competing accent hues on one
  screen.
- **Derive hover/active states cleanly:** keep hover deltas subtle (a small
  tint/lightness step or border step) rather than jarring color jumps.

## 2. Page vs. surface & dark mode parity

- **Separate page from surface:** cards, panels, and inputs should sit clearly
  apart from the page background via a subtle background step, a clean border,
  or light elevation — never indistinguishable from the canvas.
- **Dark mode elevation:** in dark mode, elevated surfaces should be slightly
  *lighter* than the page background with crisp, subtle borders. Avoid heavy
  drop shadows in dark mode (dark shadows disappear or muddy dark surfaces).
- **Theme parity:** check status text, muted labels, borders, inputs, code
  blocks, and modal scrims in both themes. Low-opacity tints often need higher
  alpha in dark mode to stay legible; status text usually needs higher
  lightness in dark mode.
- **No flash of wrong theme:** if the project supports a stored theme toggle,
  apply the theme attribute/class before first paint so the page never flashes
  on reload.

## 3. Borders & shadows

Respect whether the project uses `border`, hairline `box-shadow`, or flat
surface contrast — make it **consistent**, not rewritten to a different style.

- **Consistent line weight:** borders and dividers across cards, inputs, tables,
  and menus should share one consistent weight and neutral token instead of
  mixing random grays and widths.
- **Avoid doubled borders:** collapse adjacent borders in lists, tables, and
  grouped controls so two 1px borders don't stack into a 2px seam.
- **Restrained elevation ladder:** stick to 2–3 elevation tiers at most
  (resting surface, raised popover/dropdown, floating modal/toast). Keep
  light-mode shadows soft and low-opacity; avoid harsh dark bands.
- **Static shadows:** prefer changing background or border color on hover
  rather than animating `box-shadow`.

## 4. Radii & concentric corners

Keep the project's corner personality (sharp, subtle 4–8px, soft 12–16px, or
pill) — fix **inconsistency** and **nesting**:

- **One radius scale:** snap stray ad-hoc radii (`5px`, `7px`, `11px`) to the
  project's existing radius tokens so controls, cards, and modals feel like one
  family.
- **Concentric nested corners (`inner = outer - padding`):** when a rounded
  card, menu, or input contains a rounded child (image, highlighted menu item,
  inner button), the inner radius should equal the outer radius minus the gap
  between them. Equal nested radii look pinched at the corners.
- **Pseudo-element overlays:** use `border-radius: inherit` on overlays and
  focus/hover layers.

## 5. Overlays, headers & chrome

- **Avoid heavy glass blur:** do not put heavy `backdrop-filter: blur(...)` on
  large cards, sidebars, or modal scrims — it smears text and hurts
  readability. If used on small floating surfaces, ensure text passes AA
  contrast against the surface fill alone.
- **Modal scrims:** use a plain translucent dim (e.g. ~25–35% in light mode,
  ~50–60% in dark mode).
- **Sticky headers:** only make a header sticky if it holds controls needed
  while scrolling; give it an opaque background and account for its height with
  `scroll-padding-top` so anchor jumps aren't hidden behind it.
- **Icons:** inherit `currentColor`, set `flex-shrink: 0` inside flex/button
  rows, and keep a consistent size and stroke weight across the icon set.
