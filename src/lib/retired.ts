// Legacy paths that no longer exist. Kept minimal so old links redirect to /
// in a single 308 hop.

/** Retired docs paths folded into other components or removed. */
export const RETIRED_DOCS = [
  "agent-task",
  "approvals-inbox",
  "billing",
  "chat-app",
  "knowledge-base",
  "onboarding",
  "pricing",
  "run-history",
  "settings",
  "team-members",
  "voice-session",
  "agent-console",
  "agent-workspace",
  "ai-chat-app",
  "agent-settings",
  "connections",
  "plan-approval",
  "tool-approval",
  "merge-status",
  "file-changes",
  "turn-summary",
  "batch-progress",
  "background-run",
  "research-progress",
  "pipeline",
  "sign-in",
  "authorize",
  "brand-marks",
  "sources",
  "diff-stat",
  "stat",
  "voice-input",
  "phone-input",
  "agent-question",
  "calendar",
  "chip",
  "code-input",
  "context-menu",
  "copy-field",
  "diff-view",
  "filter-bar",
  "hover-card",
  "inline-edit",
  "kanban",
  "listbox",
  "message-branches",
  "nav-rail",
  "number-input",
  "prompt-suggestions",
  "sortable-list",
  "split-view",
  "stepper",
  "tag-input",
  "terminal-output",
  "text",
  "timeline",
  "tree",
  "usage-meter",
] as const;

export type RetiredDoc = (typeof RETIRED_DOCS)[number];

export const isRetiredDoc = (name: string): name is RetiredDoc =>
  (RETIRED_DOCS as readonly string[]).includes(name);

const REMOVED_PATHS = new Set([
  "/screens",
  "/screens.md",
  "/example",
  "/pro",
  "/pro.md",
  "/pricing",
]);

const EXACT_LEGACY_REDIRECTS: Record<string, string> = {
  "/screens": "/",
  "/screens.md": "/",
  "/example": "/",
  "/pro": "/",
  "/pro.md": "/",
  "/pricing": "/",
  "/contact": "/",
  "/thanks": "/",
  "/components": "/",
  "/docs/license": "/",
  "/docs/theme": "/",
  "/docs": "/#connect",
  "/docs/installation": "/#connect",
  "/docs/rules": "/docs/polish",
  "/docs/tailwind": "/#connect",
  "/docs/shadcn": "/#connect",
};

/** True for removed paths that must always 308 directly to / (even for .md or
 *  Accept: text/markdown requests). */
export function isRemovedRootRedirect(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return REMOVED_PATHS.has(clean) || /^\/(?:screens|pro)\/[^/]+$/.test(clean);
}

/** Final path for a legacy link so src/proxy.ts can strip retired query
 *  parameters and resolve redirects in a single 308 hop. */
export function legacyRedirectTarget(pathname: string): string | null {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (Object.hasOwn(EXACT_LEGACY_REDIRECTS, clean)) return EXACT_LEGACY_REDIRECTS[clean];
  if (/^\/(?:screens|pro)\/[^/]+$/.test(clean)) return "/";
  const comp = /^\/components\/([^/]+)$/.exec(clean);
  if (comp) return `/docs/${comp[1]}`;
  const doc = /^\/docs\/([^/]+)$/.exec(clean);
  if (doc && isRetiredDoc(doc[1])) return "/";
  return null;
}
