#!/usr/bin/env bash
# Build on Vercel only when the commit message includes [deploy] (exit 1 = build, exit 0 = skip).
msg="${VERCEL_GIT_COMMIT_MESSAGE:-}"
if printf '%s' "$msg" | grep -qi '\[deploy\]'; then
  exit 1
fi
exit 0
