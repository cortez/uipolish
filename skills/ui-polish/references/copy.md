# Copy & microcopy

Goal: clear, specific, human interface text that guides action and removes
generic AI-sounding filler — without altering the product's voice.

## 1. Specific action verbs

- Name the exact action on every button and confirmation dialog:
  - Prefer `"Save changes"`, `"Delete project"`, `"Send invite"`, `"Export CSV"`.
  - Replace vague labels like `"OK"`, `"Submit"`, `"Yes"`, `"Confirm"`, or
    `"Click here"`.
- In destructive confirmations, state what is being deleted and whether it can
  be undone, pair a specific danger verb (`"Delete API key"`) with `"Cancel"`,
  and place default focus on the safe action.

## 2. Actionable errors & honest states

- Error messages must say **what went wrong** and **how to fix it** in plain
  language:
  - `"Password must be at least 8 characters."` instead of `"Invalid input."`
  - `"Couldn’t save changes. Check your connection and try again."` instead of
    `"Error 500: Internal Server Error."`
- Never blame the user (`"You entered an invalid email"`) or use cute filler
  (`"Oops! Something went wrong!"`).
- Name the work in pending labels (`"Saving…"`, `"Searching…"`, `"Uploading…"`)
  rather than generic `"Loading…"`.

## 3. Concise labels & empty states

- Cut redundant words from UI chrome:
  - `"Saved"` instead of `"Successfully saved!"`
  - `"Download PDF"` instead of `"Click here to download the PDF"`
  - `"No results for “acme”"` + `"Clear filters"` instead of `"0 results found"`
- Empty states get three short beats: what belongs here, one sentence of
  context, and the next action when one exists.

## 4. Consistency & punctuation

- **Consistent capitalization:** use sentence case across headings, buttons,
  tabs, table headers, and settings labels — never mix random Title Case and
  sentence case on the same screen.
- **Real typographic punctuation in UI strings:**
  - Curly apostrophes and quotes (`’`, `“`, `”`) in user-facing copy (keep
    straight quotes in code).
  - Real ellipsis character (`…`), not three dots (`...`).
  - En-dash (`–`) for ranges (`2–4 items`) and multiplication sign (`×`) for
    dimensions (`1200×630`).
- **Keep copy honest:** never use marketing hype or exclamation marks in
  routine product UI ("Settings updated", not "Awesome! Settings updated!").
