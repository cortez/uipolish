# States & layout stability

Goal: every screen and control has a calm, rock-steady answer for loading,
empty, error, disabled, and success states, with zero layout shift before or
after interaction.

## 1. Loading & zero-shift busy states

- **No flicker under ~300ms:** fast operations must never flash a spinner or
  skeleton. Wait `~300ms` before showing a busy indicator; once shown, hold it
  for at least `400ms` so it resolves cleanly instead of blinking.
- **Lock button width while busy or swapping labels:** never let a button
  collapse or widen siblings when `"Save changes"` swaps to a spinner or
  `"Copy"` swaps to `"Copied"`. Stack the resting label and active spinner/label
  in the same CSS grid cell (`display: inline-grid`; both children
  `grid-area: 1 / 1`; inactive child `visibility: hidden`, never `display: none`).
  Block duplicate submissions with `aria-busy="true"` / `disabled` and always
  unlock cleanly on failure.
- **Zero-shift active & focus states:**
  - Never change `border-width` (`1px` → `2px`) on focus, selection, or error;
    use `outline` or `box-shadow` rings so layout geometry never moves by `2px`.
  - Never let bolding an active tab or filter pill push neighboring tabs
    sideways; either keep font-weight constant (using surface/color contrast) or
    reserve the bold label's width with a hidden `grid-area: 1 / 1` reserve span.
- **Reserve async & media geometry:** give images, videos, embeds, charts, and
  async panels explicit `aspect-ratio` or `min-height` matching loaded content
  so below-the-fold elements never jump as data arrives.
- **Descriptive pending labels & calm skeletons:** name the work (`"Saving…"`,
  `"Exporting…"` rather than `"Loading…"`), mirror real layout proportions in
  skeletons, and freeze skeleton shimmer under `prefers-reduced-motion: reduce`.

## 2. Empty states

Never ship bare `"No data"`, `"0 results"`, or a stranded table header above
blank space.

- **First-run / true empty state:**
  1. Concise title naming what lives here (`"No deployments yet"`).
  2. One short sentence explaining why or how items appear.
  3. One primary action (`"Deploy project"`) when the user can create one.
- **Search or filter empty state:** echo the active query (`No results for “…”`)
  and provide a one-click `"Clear filters"` reset button.

## 3. Form validation & error recovery

- **Reward early, punish late:** do not paint red errors on every keystroke
  while the user is typing a field for the first time. Validate on `blur` or
  `submit`, then clear the error *immediately* on input once the value becomes
  valid.
- **Focus first error on submit:** when form submission fails validation, move
  focus to the first invalid field and scroll it cleanly into view.
- **Actionable inline field errors:** place errors `4–6px` below the field, link
  them via `aria-invalid="true"` and `aria-describedby`, reserve or smoothly
  disclose height so fields below don't snap-jump, and state the exact fix
  (`"Enter a valid work email, like name@company.com"`, not `"Invalid input"`).
- **Never block paste or discard user input:** never intercept `onPaste` on
  password, email, or OTP fields. When a save, upload, copy, or network mutation
  fails, keep everything the user typed intact, explain what failed in plain
  language (no raw HTTP status codes or stack traces), and offer an immediate
  `Retry` action.
- **Composer shortcuts:** support `Cmd+Enter` / `Ctrl+Enter` submission on
  multi-line comment and prompt `<textarea>` fields while keeping `Enter` for
  newlines (or the established chat convention).

## 4. Disabled controls

- Prefer keeping submit controls enabled and surfacing clear validation feedback
  on click over leaving users guessing why a button is disabled.
- When a control is genuinely unavailable (permissions, prerequisites, pending
  work), explain why visibly in nearby help text (never in a hover-only `title`
  attribute), suppress `:hover` / `:active` motion, and keep disabled labels
  legible.

## 5. Immediate feedback & destructive actions

- **Sub-100ms acknowledgment:** every press or click needs instant tactile
  feedback (`:active` state, optimistic toggle where safe, or pending state).
- **Inline confirmation over toast spam:** if the result is already obvious in
  context (a row appears, a toggle flips, a button shows `"Copied"`), skip the
  toast. Reserve toasts for background completions or cross-view events, pause
  timers on hover/focus, and allow dismissal.
- **Destructive confirmations:** require explicit confirmation for irreversible
  deletes or revocations, name the target on the danger button (`"Delete project"`,
  never `"OK"` or `"Yes"`), and place initial focus on `"Cancel"` (or require
  typing the resource name for high-blast-radius actions).
- **Screen-reader parity:** announce silent visual updates (`"Copied"`,
  `"Saved"`, `"3 results"`) inside a persistent `role="status"` /
  `aria-live="polite"` element that stays mounted in the DOM.
