# Signature craft details & recipes

Goal: optional, high-craft micro-details that elevate a clean interface from
"passes the checklist" to genuinely memorable—implemented natively in the
project's own tokens, colors, and component library without adding heavy
dependencies.

Apply these selectively where they reinforce meaning (primary actions, copy/save
confirmations, live counters, compact toolbars, overlays). Never apply all of
them indiscriminately.

## 1. Morphing label & counter swaps (`TextMorph` pattern)

When a button label or live counter changes in place (`Copy` → `Copied`,
`Save` → `Saved`, `Follow` → `Following`, `12 items` → `13 items`,
`$9.95` → `$10.00`), swapping the whole string snaps harshly. Instead:

- **Anchor shared characters:** split graphemes with
  `new Intl.Segmenter(undefined, { granularity: "grapheme" })`. Reuse keys for
  matching words and shared prefix/suffix letters (`Copy` → `Copied` keeps
  `Cop` anchored) so shared letters stay put or glide horizontally via FLIP
  (`translate`) while only changed letters crossfade (`opacity` + `blur(2px)` +
  tiny `0.08em` vertical lift).
- **Roll changing numbers by place value:** when two strings differ only in
  digits, align whole digits from the right and fractional digits from the
  decimal point, reuse the digit's key, and roll the old digit out while the
  new digit rolls in (`±0.6em` along the direction of change: upward when
  increasing, downward when decreasing) inside an `overflow: hidden` mask.
- **Animate container width cleanly:** measure fractional width with
  `getBoundingClientRect()` (not rounded `offsetWidth`), animate `width` with a
  non-overshooting glide curve (`~320ms`), and pace rapid updates (`~200ms`) so
  every intermediate state is legible and the latest value always lands.
- **Keep screen readers clean:** render the plain string inside a visually
  hidden accessible span and mark the animated grapheme row `aria-hidden="true"`.
- **Reduced motion:** when `matchMedia("(prefers-reduced-motion: reduce)").matches`,
  skip ghost/FLIP animations and swap text immediately.

## 2. Optical press-layer scaling (`::before` press)

Scaling a whole `<button>` on `:active` softens its text and icon during press.
Instead, paint the fill, outline ring, and shadow on a `::before` pseudo-element
and scale only the shape:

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
    scale 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.button:active:not(:disabled)::before {
  scale: 0.985;
  transition-duration: 80ms;
}
```

Text and icons stay pixel-crisp while the control still feels physical.

## 3. Zero-shift busy & state buttons (Grid cell stacking)

Prevent buttons from shrinking or jumping sideways when swapping between idle,
loading, and confirmed states by stacking all states into one CSS Grid cell:

```css
.stateButton {
  display: inline-grid;
  place-items: center;
}

.stateButton > * {
  grid-area: 1 / 1;
  transition: opacity 120ms cubic-bezier(0.2, 0, 0, 1);
}

.stateButton[data-busy] .idleLabel {
  opacity: 0;
  visibility: hidden;
}
```

The button always reserves the widest state's exact width with zero layout shift.

## 4. Delayed busy indicator (`300ms` delay, `400ms` min hold)

Sub-300ms saves and fetches should never flash a spinner. Once a spinner does
appear, keep it visible for at least `400ms` so it doesn't blink:

```ts
// Show busy only if work takes > 300ms; once shown, hold >= 400ms.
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

## 5. Spring-sampled CSS `linear()` curves (zero JS runtime)

Use pre-sampled physics curves in pure CSS instead of shipping a JS spring
runtime for micro-interactions:

```css
:root {
  /* Snap (240ms, damping 0.8): press release, chevrons (~1.5% settle) */
  --ease-snap: linear(
    0, 0.0284, 0.0988, 0.1935, 0.2993, 0.4069, 0.5099, 0.6045, 0.6883,
    0.7607, 0.8215, 0.8714, 0.9114, 0.9427, 0.9666, 0.9842, 0.9968,
    1.0053, 1.0107, 1.0137, 1.015, 1.0151, 1.0143, 1.013, 1.0115,
    1.0099, 1.0083, 1.0067, 1.0054, 1.0042, 1.0032, 1.0023, 1
  );
  /* Glide (320ms, damping 0.9): width morphs, sheets, tab highlights (<1px settle) */
  --ease-glide: linear(
    0, 0.0269, 0.0928, 0.1802, 0.277, 0.3749, 0.4687, 0.555, 0.6324,
    0.7001, 0.7583, 0.8075, 0.8485, 0.8823, 0.9097, 0.9317, 0.9491,
    0.9628, 0.9734, 0.9815, 0.9875, 0.992, 0.9953, 0.9976, 0.9992,
    1.0003, 1.0009, 1.0013, 1.0015, 1.0015, 1.0015, 1.0014, 1.0012,
    1.0011, 1.0009, 1.0008, 1.0007, 1.0005, 1.0004, 1.0004, 1
  );
  /* Move (380ms, damping 0.72): toast stacks, layout moves (~4% overshoot) */
  --ease-move: linear(
    0, 0.0197, 0.0712, 0.1442, 0.2303, 0.3231, 0.4171, 0.5086, 0.5948,
    0.6739, 0.7446, 0.8066, 0.8597, 0.9043, 0.9409, 0.9702, 0.993,
    1.0102, 1.0225, 1.0307, 1.0357, 1.038, 1.0383, 1.0371, 1.0348,
    1.0318, 1.0284, 1.0248, 1.0212, 1.0177, 1.0145, 1.0116, 1.009,
    1.0067, 1.0048, 1.0032, 1.0019, 1.0008, 1, 0.9994, 1
  );
}
```

Reserve `bounce` / overshoot strictly for unclipped motion—never for anything
that hits a track boundary or changes a button's width.

## 6. Hairline `box-shadow` edges & concentric radii

- Draw crisp, layout-free edges with `box-shadow: inset 0 0 0 1px var(--border)`
  so active states never shift layout by `1px` and rounded corners stay uniform.
- Compute nested radii concentrically: `inner-radius = outer-radius - inset`
  (e.g. a `16px` menu with `4px` inset gives its rows a `12px` radius).
- Use solid neutral edge tokens (not low-alpha translucent blacks) so a card
  edge draws the same visual weight over both canvas and elevated surfaces.

## 7. Invisible touch hit-area expansion (`::after` inset)

Keep compact `32px` toolbar or icon buttons visually crisp while guaranteeing a
`40×40px` touch target on coarse pointers:

```css
@media (pointer: coarse) {
  .compactButton {
    position: relative;
  }
  .compactButton::after {
    content: "";
    position: absolute;
    inset: -4px;
  }
}
```

## 8. Contextual icon swaps & non-restarting micro-gestures

- **Stateful icon swap (Copy → Check, Play → Pause):** crossfade with
  `opacity` (`0 → 1`), `scale` (`0.75 → 1`), and subtle `filter: blur(2px)` over
  `140–180ms` ease-out, suppressing animation on initial mount.
- **Non-restarting WAAPI micro-gesture:** for subtle brand/confirmation marks
  (a star turning on copy, a bookmark settling), check
  `if (el.getAnimations().length) return` before calling `el.animate(...)` so
  rapid clicks let the gesture finish its breath instead of stuttering, and
  guard with `matchMedia("(prefers-reduced-motion: reduce)").matches`.

## 9. Non-scaling icon stem matching

Pair icon stroke weight with the adjacent text's stem width (`1.25` beside
regular 400 text, `1.5` beside 500–600 headings) and apply
`vector-effect="non-scaling-stroke"` so icons and text read as one line at
every size instead of thickening when scaled up.

## 10. Theme, touch & transparency hygiene

- **iOS focus-zoom guard:** prevent mobile Safari from zooming into inputs
  smaller than `16px` without affecting desktop sizing:

```css
@supports (-webkit-touch-callout: none) {
  input:not([type="checkbox"], [type="radio"], [type="range"]),
  textarea,
  select {
    font-size: max(16px, 1em);
  }
}
```

- **Reduced transparency fallback:** when using translucent glass panels
  (`backdrop-filter: blur(12px)`), fall back to an opaque surface under
  `@media (prefers-reduced-transparency: reduce)`.
- **Hover gating:** wrap every `:hover` visual shift in `@media (hover: hover)`
  so touch taps never leave sticky hover states behind.
