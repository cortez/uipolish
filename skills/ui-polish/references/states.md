# States

Goal: the interface has a clear, calm answer for every moment — loading, empty,
error, disabled, and success — not just the happy path with data.

## 1. Loading

- **No flicker under ~300ms:** fast responses should never flash a spinner or
  skeleton. Delay showing loading indicators ~300ms; once shown, keep them
  visible at least 400ms so they don't blink off immediately.
- **Reserve layout space:** hold the height or `aspect-ratio` of async content
  and images before they arrive so the page never jumps when data lands.
- **Stable buttons while busy:** keep the button's width stable during async
  submission (never shrink or reflow sibling controls). Ignore duplicate clicks
  while pending (`aria-busy="true"` / `aria-disabled="true"`), and always
  recover cleanly on error.
- **Name the work when helpful:** prefer descriptive pending copy ("Saving…",
  "Searching…") over generic "Loading…".
- **Skeletons only for known layouts:** match the real content's structure and
  proportions; keep skeletons still under `prefers-reduced-motion: reduce`.

## 2. Empty states

Never leave a bare `"No data"` or `"0 results"` string, or an empty table header
row with nothing underneath.

- **True empty state:**
  1. Clear one-line title ("No projects yet").
  2. One short sentence of context or next-step guidance.
  3. One primary action ("Create project") when an action exists.
- **Search / filter empty state:** echo what was searched or filtered
  (`No results for “…”`) and offer a one-click reset ("Clear filters").

## 3. Errors & validation

- **Validate on blur or submit**, not on every keystroke during the user's first
  attempt. Clear the error immediately once fixed.
- **Actionable field errors:** place errors adjacent to the field (`4–6px`
  below) at readable size, link them via `aria-invalid="true"` and
  `aria-describedby`, and state how to fix the issue ("Password needs at least
  8 characters", not "Invalid input"). Reserve or smoothly transition space so
  forms don't jump jarringly.
- **Mutation & network failures:** never silently swallow a failed fetch, save,
  copy, or delete. Preserve the user's input, explain what failed in plain
  language (no raw HTTP codes or stack traces), and provide a Retry action.

## 4. Disabled controls

- Prefer an enabled control with clear validation over an unexplained disabled
  button.
- When a control is genuinely disabled, make the reason discoverable without
  hovering, remove hover animations, and ensure reduced opacity stays legible.

## 5. Success, feedback & destructive actions

- **Immediate acknowledgment:** every action should respond visually within
  ~100ms (press state, optimistic update where safe, or pending state).
- **Inline feedback over noisy toasts:** if a change is already visible in
  place, skip the toast. When using toasts, keep copy brief ("Saved"),
  auto-dismiss after 4–6s (longer if actionable), and allow manual dismissal.
- **Destructive confirmations:** confirm irreversible actions with specific
  action verbs ("Delete project", not "OK" or "Yes"), danger styling on the
  confirm button, and safe default focus on Cancel.
- **Live regions:** announce visual-only status updates (e.g. "Copied", "Saved")
  in a `role="status"` / `aria-live="polite"` region for screen readers.
