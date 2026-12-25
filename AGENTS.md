# Working in this repo

UI Polish polishes any frontend from your coding agent without touching your
brand: an MCP server with a complete single-run 12-step UI & UX polish pass, a
38-rule zero-dependency static craft scanner, framework-agnostic design rules, a
REST API, a CLI (`bin/uipolish.mjs`), and an installable agent skill
(`skills/uipolish`), all published from the same source files. Change the source
once and every surface follows.

To *use* UI Polish in another project, see
[skills/uipolish/SKILL.md](skills/uipolish/SKILL.md) instead.

## Where things live

- `src/lib/polish.ts`: the ordered 12-step frontend UI & UX polish pass shared
  by the MCP `polish` tool, `/docs/polish`, `/llms.txt`, and `skills/uipolish`.
- `src/lib/scanner.mjs` & `src/lib/audit.ts`: the unified 38-rule
  zero-dependency static craft scanner shared by MCP `audit_code` and the CLI.
- `bin/uipolish.mjs`: the zero-dependency CLI (`uipolish` scanner, `uipolish init`
  `.mcp.json` + local skill installer, and `uipolish mcp` offline `stdio` MCP).
- `foundation/opinions.md`: the ten universal craft calls every rule shares.
- `foundation/rules/*.md`, `checklist.md`: the brand-neutral design rules.
- `foundation/tokens.css`: the internal site tokens used by `src/`.
- `foundation/skill-template.md`: the skill template. `npm run skill` writes
  `skills/uipolish/` (including `agents/openai.yaml`) from it, the rules and
  `src/lib/polish.ts`; never edit `skills/` by hand.
- `scripts/bundle-content.mjs`: bundles `foundation/` into
  `src/lib/content-bundle.json` (gitignored) at build time so runtime handlers
  do zero disk reads.
- `src/ui/`: internal UI primitives used by the site itself.

## Rules for site changes

- CSS modules read `--ui-*` tokens only. No literal colors, durations or
  easings; if a value is missing, it belongs in `foundation/tokens.css`.
- Keep all MCP, API, Markdown, and skill outputs brand-neutral with zero
  `--ui-*` token leakage and zero external author, showcase library, or
  internal component name leakage (`tests/agents.test.mjs` enforces this).
- Follow the rules in `foundation/` for anything you build here: the site is
  the first user of UI Polish.

## Deploys and cost

Every build and every function costs money, and the plan includes $20 a month
for everything. Ship at most once a day: batch work on `main` and put `[deploy]`
on one commit (`scripts/vercel-ignore-build.sh`). Never add a dependency over a
few MB to a route that does not need it, and never run a function per request
where a cached or static answer will do.

## Checks

```sh
npm run typecheck
npm run lint
npm run build && npm test   # or BASE_URL=http://localhost:3000 npm test
```

`npm test` fails if `skills/uipolish` is out of date with `foundation/`.
