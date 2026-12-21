# Signature craft details & fail-safe motion recipes

Goal: lightweight, zero-dependency UI primitives and micro-interactions that
make an interface feel unmistakably crafted—engineered so they **never** flash
on initial load, break on resize, shift layout, or fail mid-interruption.

Pick the recipes that naturally elevate the components already in the project
(tabs, segmented controls, disclosures, sidebars, menus, copy/save buttons, live
counters). Never force decoration onto dense data or keyboard-heavy shortcuts,
and express every value in the project's own tokens and styling system.

## 1. Fail-safe sliding tab & segmented-control indicators

Static tabs and segmented controls feel sharper when the active pill glides
between options—**provided it never flies in from `(0, 0)` on mount, lags on
resize, or turns text illegible mid-slide**. Pick one of two bulletproof
patterns:

### Pattern A: Dual-layer `clip-path` pill (best when active text inverts color)

When the active pill uses a high-contrast fill (e.g. dark ink pill with white
text over light muted tabs), animating a separate background div causes dark
text to collide with the dark pill mid-flight. Instead, overlay an
`aria-hidden="true"` active-styled duplicate of the tab labels and clip it to
the active button's bounds:

```css
.segmented {
  position: relative;
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  padding: 4px;
  border-radius: 12px; /* outer = inner (8px) + padding (4px) */
}

/* Fallback static style before JS measures — zero SSR/mount flash */
.segmented:not([data-ready]) .tab[aria-selected="true"] {
  background: var(--pill-bg);
  color: var(--pill-fg);
  border-radius: 8px;
}

.activeOverlay {
  position: absolute;
  inset: 4px;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  background: var(--pill-bg);
  color: var(--pill-fg);
  pointer-events: none;
  opacity: 0;
  /* Concentric inner radius = 12px - 4px = 8px */
  clip-path: inset(0 var(--clip-right, 100%) 0 var(--clip-left, 0%) round 8px);
}

.segmented[data-ready] .activeOverlay {
  opacity: 1;
}

/* Enable glide ONLY after initial measurement frame, never on first paint */
.segmented[data-animate] .activeOverlay {
  transition: clip-path 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

@media (prefers-reduced-motion: reduce) {
  .segmented[data-animate] .activeOverlay {
    transition: none;
  }
}
```

Measure with `ResizeObserver` (`leftPct = (btn.offsetLeft / trackWidth) * 100`,
`rightPct = 100 - ((btn.offsetLeft + btn.offsetWidth) / trackWidth) * 100`), set
`data-ready` immediately so frame 0 is settled, and set `data-animate` inside
the next `requestAnimationFrame` (temporarily suppressing `data-animate` inside
the `ResizeObserver` callback so window resizes snap cleanly instead of
drifting).

### Pattern B: Measured `translate3d` background pill (same-polarity text)

When active and inactive tabs share similar text polarity (e.g. a subtle white
card sliding inside a muted gray segmented track):

- Render one `aria-hidden="true"` `.pill` element (`position: absolute; top: 4px; bottom: 4px; left: 0; border-radius: 8px; pointer-events: none`) inside the `padding: 4px; border-radius: 12px` track (`12 - 4 = 8` concentric!).
- Keep the active button's own CSS fallback background visible until `data-ready` flips so SSR/no-JS renders identically.
- Position with `transform: translate3d(${activeEl.offsetLeft}px, 0, 0)` and `width: ${activeEl.offsetWidth}px`, turn on `transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), width 200ms cubic-bezier(0.22, 1, 0.36, 1)` only *after* first measurement (`requestAnimationFrame`), and re-sync in `ResizeObserver` with transitions paused.

## 2. Smooth disclosures, expandable sections & rotating chevrons

Never mount/unmount two separate chevron SVGs (causes harsh flipping) or
animate `max-height: 999px` (causes dead delay on close):

```css
.disclosureBody {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 200ms cubic-bezier(0.23, 1, 0.32, 1),
    opacity 160ms cubic-bezier(0.2, 0, 0, 1);
}

.disclosureBody[data-open="true"] {
  grid-template-rows: 1fr;
  opacity: 1;
}

.disclosureInner {
  overflow: hidden;
  min-height: 0;
}

.chevron {
  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);
}

[aria-expanded="true"] .chevron {
  transform: rotate(180deg);
}

@media (prefers-reduced-motion: reduce) {
  .disclosureBody,
  .chevron {
    transition: none;
  }
}
```

Set `inert` on `.disclosureInner` while closed so hidden controls cannot receive
keyboard Tab focus.

## 3. Origin-aware popovers, menus & instant-warmup tooltips

Menus and popovers should emerge from their trigger (never `scale(0)`, never
`transform-origin: center` unless it is an unanchored centered modal) and release
pointer events the instant they start closing:

```css
.popover {
  transform-origin: var(--transform-origin, top center);
  transition:
    opacity 160ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
}

.popover[data-starting-style],
.popover[data-ending-style],
.popover[data-state="closed"] {
  opacity: 0;
  transform: scale(0.96);
  pointer-events: none;
}

/* Tooltips: ~350ms initial hover delay, then 0ms while toolbar is warm */
.tooltip[data-instant] {
  transition-duration: 0ms;
}
```

Ensure inner menu items stay concentric with the menu shell (e.g. `14px` outer
shell with `6px` padding → `8px` item radius).

## 4. Zero-shift busy buttons & contextual icon crossfades (`Copy` → `Check`)

Stack idle, busy, and confirmed states into one `1 / 1` CSS Grid cell so button
width never shifts by a single pixel, and crossfade stateful icons with scale +
subtle blur (kept mounted so initial page load never animates):

```css
.stateButton {
  display: inline-grid;
  place-items: center;
}

.stateButton > * {
  grid-area: 1 / 1;
  transition:
    opacity 150ms cubic-bezier(0.2, 0, 0, 1),
    transform 150ms cubic-bezier(0.2, 0, 0, 1),
    filter 150ms cubic-bezier(0.2, 0, 0, 1);
}

.stateButton [data-inactive="true"] {
  opacity: 0;
  transform: scale(0.72);
  filter: blur(2px);
  visibility: hidden;
  pointer-events: none;
}
```

## 5. Optical press-layer scaling (`::before` press)

Apply subtle press feedback (`0.97–0.985`) to standalone action buttons—never to
dropdown triggers, tabs, cards, or images. Painting the fill and ring on
`::before` scales only the shape so label text stays razor-sharp:

```css
.button {
  position: relative;
  isolation: isolate;
}

.button::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--btn-bg);
  box-shadow: inset 0 0 0 1px var(--btn-edge), var(--btn-shadow);
  transition:
    background-color 120ms cubic-bezier(0.2, 0, 0, 1),
    box-shadow 120ms cubic-bezier(0.2, 0, 0, 1),
    scale 200ms cubic-bezier(0.23, 1, 0.32, 1);
}

.button:active:not(:disabled)::before {
  scale: 0.98;
  transition-duration: 70ms;
}
```

## 6. Morphing label & counter swaps (`TextMorph` pattern)

When a primary button label or live counter updates in place (`Copy` → `Copied`,
`Save` → `Saved`, `12 items` → `13 items`, `$9.95` → `$10.00`):

- **Anchor shared characters:** split graphemes via
  `new Intl.Segmenter(undefined, { granularity: "grapheme" })`, keep shared
  prefix/suffix letters anchored via FLIP `translate`, and crossfade changed
  letters (`opacity` + `blur(2px)` + `0.08em` lift).
- **Roll changing digits by place value:** align whole digits from the right,
  roll old/new digits (`±0.6em` along the direction of change) inside an
  `overflow: hidden` mask with `tabular-nums`.
- **Keep screen readers & reduced motion clean:** expose one plain string in an
  accessible span (`aria-hidden="true"` on the split glyphs) and swap instantly
  under `prefers-reduced-motion: reduce`.

## 7. Delayed busy indicator (`300ms` delay, `400ms` min hold)

Sub-300ms actions never flash a spinner; once shown, hold `>= 400ms`:

```ts
let shownAt = 0;
let showTimer: ReturnType<typeof setTimeout> | undefined;
let hideTimer: ReturnType<typeof setTimeout> | undefined;

export function setBusy(active: boolean, onChange: (visible: boolean) => void) {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  if (active) {
    showTimer = setTimeout(() => {
      shownAt = performance.now();
      onChange(true);
    }, 300);
  } else if (shownAt) {
    const remaining = Math.max(0, 400 - (performance.now() - shownAt));
    hideTimer = setTimeout(() => {
      shownAt = 0;
      onChange(false);
    }, remaining);
  } else {
    onChange(false);
  }
}
```

## 8. Spring-sampled CSS `linear()` curves (zero JS runtime)

```css
:root {
  /* Snap (240ms, damping 0.8): press release, chevrons (~1.5% settle) */
  --ease-snap: linear(
    0, 0.0284, 0.0988, 0.1935, 0.2993, 0.4069, 0.5099, 0.6045, 0.6883,
    0.7607, 0.8215, 0.8714, 0.9114, 0.9427, 0.9666, 0.9842, 0.9968,
    1.0053, 1.0107, 1.0137, 1.015, 1.0151, 1.0143, 1.013, 1.0115,
    1.0099, 1.0083, 1.0067, 1.0054, 1.0042, 1.0032, 1.0023, 1
  );
  /* Glide (320ms, damping 0.9): sliding tab pills, sheets (<1px settle) */
  --ease-glide: linear(
    0, 0.0269, 0.0928, 0.1802, 0.277, 0.3749, 0.4687, 0.555, 0.6324,
    0.7001, 0.7583, 0.8075, 0.8485, 0.8823, 0.9097, 0.9317, 0.9491,
    0.9628, 0.9734, 0.9815, 0.9875, 0.992, 0.9953, 0.9976, 0.9992,
    1.0003, 1.0009, 1.0013, 1.0015, 1.0015, 1.0015, 1.0014, 1.0012,
    1.0011, 1.0009, 1.0008, 1.0007, 1.0005, 1.0004, 1.0004, 1
  );
}
```

Never put overshoot curves on clipped tracks or width animations.

## 9. Concentric inset & touch hit-area hygiene

- **3-sided inset formula:** for an inner chip, button, or `<kbd>` inside a bar,
  set `inline-end padding = (outerHeight - innerHeight) / 2` and
  `innerRadius = max(0px, outerRadius - inset)` so top, bottom, and trailing
  gaps match visually.
- **Invisible coarse-pointer hit expansion (`>= 40×40px`):** expand compact
  `32px` icon buttons via `@media (pointer: coarse) { .btn::after { content: ""; position: absolute; inset: -4px; } }`.
- **iOS focus-zoom guard (`>= 16px`) & hover gating:** keep touch inputs
  `font-size: max(16px, 1em)` on iOS WebKit and wrap all `:hover` visual changes
  in `@media (hover: hover) and (pointer: fine)`.
