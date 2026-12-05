import bundle from "@/lib/content-bundle.json";
import { inTailwindLayer } from "@/lib/tailwind-layer";

// foundation/ and registry/ are bundled into content-bundle.json at build time
// (scripts/bundle-content.mjs), so the MCP server, API routes, shadcn registry
// and Markdown twins do zero disk I/O at request time.

export type ComponentMeta = {
  name: string;
  title: string;
  summary: string;
  blurb?: string;
  /** "agent": components in the AI interfaces category. */
  kit?: "agent";
  /** "block": a whole section composed from components. */
  type?: "block";
  version: string;
  dependencies: string[];
  /** npm packages its code imports, as name@range (e.g. @base-ui/react@^1.9.0). */
  packages?: string[];
  /** Building block other components use; not counted as a component. */
  primitive?: boolean;
};

export type ComponentFile = { path: string; content: string };

type BundledComponent = {
  meta: ComponentMeta;
  guide: string;
  files: ComponentFile[];
};

type ContentBundle = {
  rules: Record<string, string>;
  foundation: {
    "tokens.css": string;
    "opinions.md": string;
    "checklist.md": string;
    "tailwind.md": string;
    "tailwind.css": string;
    "shadcn.md": string;
    "shadcn.css": string;
  };
  components: Record<string, BundledComponent>;
};

const DATA = bundle as unknown as ContentBundle;
const RULE_TOPICS = Object.keys(DATA.rules).sort();
const ALL_COMPONENTS: ComponentMeta[] = Object.values(DATA.components).map((c) => c.meta);
const TAILWIND_DOC = `${DATA.foundation["tailwind.md"]}\n## tailwind.css\n\n\`\`\`css\n${DATA.foundation["tailwind.css"]}\`\`\`\n`;

export type Opinion = { title: string; body: string };

const OPINIONS: Opinion[] = DATA.foundation["opinions.md"]
  .split("\n")
  .map((l) => /^- \*\*(.+?)\*\* (.+)$/.exec(l))
  .filter((m): m is RegExpExecArray => m !== null)
  .map((m) => ({ title: m[1], body: m[2] }));

const tailwindFilesCache = new Map<string, ComponentFile[]>();

export async function listRuleTopics(): Promise<string[]> {
  return RULE_TOPICS;
}

export async function getRule(topic: string): Promise<string | null> {
  return Object.hasOwn(DATA.rules, topic) ? DATA.rules[topic] : null;
}

export async function getFoundationFile(name: keyof ContentBundle["foundation"]): Promise<string> {
  return DATA.foundation[name];
}

export async function getTokens(): Promise<string> {
  return DATA.foundation["tokens.css"];
}

/** foundation/opinions.md: the calls UI Polish makes, as title and body. */
export async function getOpinions(): Promise<Opinion[]> {
  return OPINIONS;
}

export async function getChecklist(): Promise<string> {
  return DATA.foundation["checklist.md"];
}

/** Using UI Polish with Tailwind CSS v4: the guide, then the bridge file
 *  that names the roles as Tailwind theme values. */
export async function getTailwind(): Promise<string> {
  return TAILWIND_DOC;
}

/** Installing with the shadcn CLI. */
export async function getShadcn(): Promise<string> {
  return DATA.foundation["shadcn.md"];
}

/** Every npm package a set of components imports, deduplicated. */
export function packagesOf(parts: ComponentMeta[]) {
  return [...new Set(parts.flatMap((p) => p.packages ?? []))].sort();
}

/** One install line for those packages, or null when there are none. */
export function installLine(packages: string[]) {
  return packages.length ? `npm install ${packages.join(" ")}` : null;
}

export async function listComponents(): Promise<ComponentMeta[]> {
  return ALL_COMPONENTS;
}

export async function getComponentMeta(name: string): Promise<ComponentMeta | null> {
  if (!/^[a-z0-9-]+$/.test(name)) return null;
  return Object.hasOwn(DATA.components, name) ? DATA.components[name].meta : null;
}

/** A component's files. With `tailwind`, its CSS modules come inside
 *  Tailwind's components layer, so utility classes override them. */
export async function getComponentFiles(name: string, { tailwind = false } = {}): Promise<ComponentFile[]> {
  if (!/^[a-z0-9-]+$/.test(name) || !Object.hasOwn(DATA.components, name)) return [];
  const raw = DATA.components[name].files;
  if (!tailwind) return raw;
  let cached = tailwindFilesCache.get(name);
  if (!cached) {
    cached = raw.map((f) => ({
      path: f.path,
      content: f.path.endsWith(".module.css") ? inTailwindLayer(f.content) : f.content,
    }));
    tailwindFilesCache.set(name, cached);
  }
  return cached;
}

export async function getComponentGuide(name: string): Promise<string> {
  if (!/^[a-z0-9-]+$/.test(name) || !Object.hasOwn(DATA.components, name)) {
    throw new Error(`No component guide for "${name}"`);
  }
  return DATA.components[name].guide;
}
