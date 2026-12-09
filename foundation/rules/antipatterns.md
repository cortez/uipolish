# Anti-patterns

Check these before cosmetic polish. Every item below is a broken promise where
the interface signals something it does not honor.

## 1. Affordance lies

- **Hover states on non-interactive elements:** background tints, lifts, or
  `cursor: pointer` on static cards or labels falsely promise clickability.
  Conversely, every genuinely interactive element needs clear hover, active,
  and `:focus-visible` states.
- **Nested interactive elements:** never put a `<button>` inside a clickable
  card or an `<a>` inside an `<a>`. Use a stretched primary link and lift
  secondary actions with `position: relative`.
- **Hover-only actions:** never gate essential content or controls (like a
  delete or copy button) behind `:hover` — touch and keyboard users can't reach
  them.
- **`title` attributes as required tooltips:** native `title` tooltips fail on
  touch and keyboard focus. Render important context visibly or in an accessible
  tooltip.
- **Disguised links or fake links:** links should be clearly distinguishable
  from body text; non-links shouldn't be styled like links.

## 2. State & layout traps

- **Transitions only on `:hover`:** causes smooth enter and harsh snap exit.
  Always declare transitions on the base selector.
- **State changes that reflow siblings:** bolding an active tab, growing a
  border from `1px` to `2px`, or swapping button text for a narrower spinner
  shifts adjacent controls. Reserve width/border space so nothing jumps.
- **Sticky `:hover` on touch:** gate hover-only visual effects with
  `@media (hover: hover)` so tapped items don't stay highlighted on mobile.
- **Silent async failures:** a fetch, save, or clipboard write with no error
  branch leaves buttons silently doing nothing on failure.
- **Inaudible icon-only feedback:** flipping a copy icon to a check without a
  `role="status"` live region leaves screen-reader users in the dark.

## 3. Motion & loading traps

- **Re-triggering scroll animations:** content re-animating on scroll-back turns
  reading into a slideshow.
- **Ambient motion near reading content:** pulsing dots, floating icons, or
  bouncing badges next to prose pull the eye off every line.
- **Sub-300ms loading flashes:** flashing a spinner or skeleton for a 100ms
  request feels slower and jankier than showing nothing.
- **Disabled without explanation:** prefer enabled + validation error; if truly
  disabled, show why without requiring hover.

## 4. Environmental & stacking debt

- **`100vh` on mobile:** clips behind dynamic browser toolbars. Use `100dvh` or
  `100svh`.
- **Missing safe-area insets:** fixed bottom bars/chrome collide with notches
  and home indicators without `env(safe-area-inset-*)`.
- **Scroll-chaining modals:** add `overscroll-behavior: contain` on scrollable
  overlays so background content doesn't scroll behind them.
- **Hardcoded single-theme values:** raw `#fff`, `#000`, or light-only shadows
  break dark mode. Verify every change in every theme the project ships.
- **Zoom & overflow clipping:** fixed heights on text boxes clip at 200% zoom;
  `overflow: hidden` on wrappers silently clips focus rings and popovers. Use
  `min-height` and `overflow: clip` where appropriate.
- **Z-index sprawl:** replace `z-index: 9999` with a small, documented layer
  ladder (e.g. dropdown 10, sticky 20, overlay 30, modal 40, toast 50) and
  `isolation: isolate`.
- **Unscrollable overflow regions:** `overflow-x: auto` tables and code blocks
  need keyboard accessibility (`tabindex="0"` with an accessible label when no
  focusable descendant exists).
