// Deterministic, zero-I/O static craft scanner shared by the MCP `audit_code`
// tool. Catches high-signal UI craft defects in CSS, HTML, JSX/TSX, Vue,
// Svelte, and Astro snippets without imposing any brand or design tokens.

export type AuditSeverity = "HIGH" | "MEDIUM" | "LOW";

export type AuditFinding = {
  rule: string;
  severity: AuditSeverity;
  topic: string;
  line: number;
  match: string;
  fix: string;
};

type RuleDef = {
  id: string;
  severity: AuditSeverity;
  topic: string;
  pattern: RegExp;
  fix: string;
  /** Optional predicate to filter out false positives given the full line & surrounding context. */
  ignore?: (line: string, allLines: string[], lineIndex: number) => boolean;
};

const RULES: readonly RuleDef[] = [
  {
    id: "no-zoom-lock",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /\b(user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?)\b/i,
    fix: "Remove pinch-zoom locks so mobile users can zoom freely.",
  },
  {
    id: "no-100vh",
    severity: "HIGH",
    topic: "spacing",
    pattern: /\b(100vh|min-h-screen|h-screen)\b/,
    fix: "Use 100dvh or 100svh (h-dvh / min-h-dvh) so mobile browser bars do not clip content.",
    ignore: (line) => /100[ds]vh/.test(line),
  },
  {
    id: "no-outline-none",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /(\boutline\s*:\s*(none|0)\b|\boutline-none\b)/,
    fix: "Never strip focus outlines without an accessible :focus-visible replacement (>= 3:1 contrast).",
    ignore: (_line, allLines, idx) => {
      const windowText = allLines.slice(Math.max(0, idx - 2), Math.min(allLines.length, idx + 4)).join("\n");
      return /focus-visible|box-shadow|ring-|\bmain:focus\b/.test(windowText);
    },
  },
  {
    id: "no-clickable-div",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /<(div|span)\b[^>]*\bonClick\b/,
    fix: "Use a native <button type=\"button\"> or <a href> instead of a clickable <div>/<span>.",
    ignore: (line) => /\brole\s*=/.test(line),
  },
  {
    id: "no-positive-tabindex",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /\btab[Ii]ndex\s*=\s*[{"']?[1-9]\d*[}"']?/,
    fix: "Avoid positive tabIndex values; use 0 or -1 and follow natural DOM order.",
  },
  {
    id: "no-missing-img-alt",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /<img\b(?![^>]*\balt\s*=)[^>]*>/i,
    fix: "Add a meaningful alt attribute (or alt=\"\" if purely decorative).",
  },
  {
    id: "no-transition-all",
    severity: "MEDIUM",
    topic: "motion",
    pattern: /(\btransition\s*:\s*all\b|\btransition-property\s*:\s*all\b|\btransition-all\b)/,
    fix: "Declare exact properties (e.g. transform, opacity, background-color) instead of transitioning all.",
  },
  {
    id: "no-layout-transition",
    severity: "MEDIUM",
    topic: "motion",
    pattern: /\btransition(?:-property)?\s*:[^;]*\b(width|height|top|left|right|bottom|margin|padding)\b/,
    fix: "Animate compositor properties (transform, opacity) instead of layout properties.",
  },
  {
    id: "no-small-mobile-input",
    severity: "MEDIUM",
    topic: "accessibility",
    pattern: /<(input|textarea|select)\b[^>]*\btext-(xs|\[1[0-5]px\])\b/i,
    fix: "Keep mobile form inputs >= 16px (text-base on mobile) to prevent iOS focus zoom.",
    ignore: (line) => /\btext-base\b|\bsm:text-/.test(line) && !/\btext-xs\b/.test(line.split(/\s+/).filter((t) => !t.includes(":")).join(" ")),
  },
  {
    id: "no-vague-button-label",
    severity: "MEDIUM",
    topic: "copy",
    pattern: /<button\b[^>]*>\s*(OK|Submit|Click here|Yes|Confirm)\s*<\/button>/i,
    fix: "Use a specific verb + noun label (e.g. 'Save changes', 'Delete key') instead of generic copy.",
  },
  {
    id: "no-z-index-sprawl",
    severity: "LOW",
    topic: "antipatterns",
    pattern: /(\bz-index\s*:\s*\d{4,}\b|\bz-\[\d{4,}\])/,
    fix: "Replace magic z-index values (>= 1000) with a small, consistent layer scale.",
  },
  {
    id: "no-scale-zero",
    severity: "LOW",
    topic: "motion",
    pattern: /(\bscale\(\s*0\s*\)|\bscale-0\b)/,
    fix: "Avoid entering popovers/menus from scale(0); start around scale(0.95–0.98) with opacity: 0.",
  },
  {
    id: "no-target-blank-unsafe",
    severity: "LOW",
    topic: "accessibility",
    pattern: /<a\b[^>]*\btarget\s*=\s*["']_blank["'](?![^>]*\brel\s*=\s*["'][^"']*noopener)[^>]*>/i,
    fix: "Add rel=\"noopener noreferrer\" on target=\"_blank\" links.",
  },
  {
    id: "no-ascii-ellipsis",
    severity: "LOW",
    topic: "copy",
    pattern: />[^<>{}]*[A-Za-z]\.\.\.[^<>{}]*</,
    fix: "Use the real typographic ellipsis character (…) instead of three dots (...) in UI copy.",
  },
];

const SEVERITY_ORDER: Record<AuditSeverity, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

export function auditCode(code: string): AuditFinding[] {
  const lines = code.split(/\r?\n/);
  const findings: AuditFinding[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    // Skip single-line comments
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) continue;

    for (const rule of RULES) {
      const m = rule.pattern.exec(line);
      if (!m) continue;
      if (rule.ignore?.(line, lines, i)) continue;
      findings.push({
        rule: rule.id,
        severity: rule.severity,
        topic: rule.topic,
        line: i + 1,
        match: m[0].trim().slice(0, 80),
        fix: rule.fix,
      });
    }
  }

  findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.line - b.line);
  return findings;
}

export function formatAuditMarkdown(code: string, filename?: string): string {
  const findings = auditCode(code);
  const label = filename?.trim() ? `\`${filename.trim()}\`` : "snippet";

  if (findings.length === 0) {
    return [
      `# UI Polish audit: ${label}`,
      "",
      "No deterministic craft defects detected by the static rules.",
      "",
      "For deeper visual, layout, contrast, state, and copy checks, run `polish` (or `polish` with `mode: \"review\"`).",
    ].join("\n");
  }

  const counts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const f of findings) counts[f.severity]++;
  const topics = [...new Set(findings.map((f) => f.topic))];

  const rows = findings.map(
    (f) =>
      `| \`${f.severity}\` | L${f.line} | \`${f.rule}\` | \`${f.match.replace(/\|/g, "\\|").replace(/`/g, "'")}\` | ${f.fix} |`,
  );

  return [
    `# UI Polish audit: ${label}`,
    "",
    `Found **${findings.length}** issue${findings.length === 1 ? "" : "s"} (${counts.HIGH} high, ${counts.MEDIUM} medium, ${counts.LOW} low).`,
    "",
    "| Severity | Line | Rule | Found | Fix |",
    "| --- | --- | --- | --- | --- |",
    ...rows,
    "",
    `Load full rules: \`get_rules({ topics: ${JSON.stringify(topics)} })\``,
  ].join("\n");
}
