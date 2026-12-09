# Accessibility & keyboard

Goal: every interactive flow works effortlessly by keyboard, screen reader,
touch, and high-contrast modes — without breaking the visual design.

## 1. Semantic HTML first

- Use native `<button type="button">` for actions and `<a href>` for
  navigation. Never ship clickable `<div>` or `<span>` elements.
- Never nest interactive elements (`<button>` inside a clickable card, `<a>`
  inside `<a>`). Use a stretched primary link and lift secondary controls with
  `position: relative`.
- Use proper document landmarks (`<header>`, `<nav aria-label="…">`, `<main>`,
  `<footer>`), one `<h1>` per view, and never skip heading levels.
- Provide a skip-to-content link as the first focusable element on pages with
  navigation.

## 2. Focus management

- Every interactive control must show a clear, un-animated `:focus-visible`
  indicator on every surface and theme it sits on (WCAG AA >= 3:1 contrast).
- Never remove focus outlines (`outline: none`) without a visible replacement.
  Never let an ancestor's `overflow: hidden` clip focus rings.
- **Overlays (dialogs, drawers, sheets, popovers):**
  - Trap focus inside modal dialogs while open (or mark background `inert`).
  - Close on `Escape`.
  - Return focus to the exact trigger element when closed.
  - Lock background scroll cleanly without layout shift.

## 3. Keyboard navigation patterns

- Tab order must match visual reading order; never use positive `tabindex`
  values (`tabindex="1"`, etc.).
- Composite widgets (tabs, menus, listboxes, radio groups, toolbars) should
  support Arrow-key navigation (roving `tabindex` or `aria-activedescendant`),
  `Home`/`End`, and `Enter`/`Space` activation.
- Scrollable `overflow-x: auto` regions (tables, code blocks) without focusable
  children need `tabindex="0"` and an accessible name so keyboard users can
  scroll them.

## 4. Forms, labels & announcements

- Pair every input with a visible `<label htmlFor="…">` (never rely on
  `placeholder` as a label).
- Group related radios or checkboxes inside `<fieldset>` with a `<legend>`.
- Link validation errors via `aria-invalid="true"` and `aria-describedby`
  pointing to the error element's `id`.
- Add standard `autocomplete` attributes (`email`, `name`, `current-password`,
  `one-time-code`) so password managers and autofill work smoothly.
- Give every icon-only button a concise `aria-label`; mark decorative SVGs
  `aria-hidden="true"`; give images meaningful `alt` (or `alt=""` if
  decorative).
- Announce visual-only state updates ("Copied", "Saved", filter result counts)
  in a `role="status"` / `aria-live="polite"` region; reserve `role="alert"`
  for urgent errors.

## 5. Forced colors & zoom

- Support Windows High Contrast / Forced Colors (`@media (forced-colors: active)`):
  if controls rely on `box-shadow` or subtle background fills instead of
  `border`, add a `1px solid transparent` border or forced-colors outline so
  edges and focus rings never vanish.
- Verify layouts stay readable and unclipped at `200%` browser zoom (`min-height`
  instead of rigid fixed heights on text containers; never `user-scalable=no`).
