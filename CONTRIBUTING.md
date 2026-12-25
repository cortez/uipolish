# Contributing

Issues and pull requests are welcome. See [AGENTS.md](AGENTS.md) for repo
conventions.

- Keep all MCP, API, Markdown, and skill outputs brand-neutral with zero
  `--ui-*` token leakage and zero external author, library, or internal
  component name references.
- Site CSS modules read `--ui-*` tokens from `foundation/tokens.css` only.
- Static scanner rules live in `src/lib/scanner.mjs` (shared by MCP
  `audit_code` and `bin/uipolish.mjs`).
- `skills/uipolish/` is generated from `foundation/` and `src/lib/polish.ts`:
  edit the source, then run `npm run skill`.

Before opening a pull request:

```bash
npm install
npm run skill
npm run typecheck && npm run lint
npm run build && npm test
```
