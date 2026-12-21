// Deterministic, zero-I/O static craft scanner shared by the MCP `audit_code`
// tool. Catches high-signal UI craft, micro-geometry, and CLS defects in CSS,
// HTML, JSX/TSX, Vue, Svelte, and Astro snippets without imposing brand tokens.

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
  ignore?: (line: string, allLines: string[], lineIndex: number, match: RegExpExecArray) => boolean;
};

const SCALE_STEPS = new Set([
  0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96, 112, 128,
]);

const RADIUS_STEPS = new Set([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 9999]);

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
    fix: "Use 100svh for static page sections (min-h-svh) or 100dvh for full-screen overlays (h-dvh) so mobile browser bars never clip or shift layout.",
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
      return /focus-visible|box-shadow|ring-|\bmain:focus\b|tabIndex=\{-1\}|tabindex="-1"/.test(windowText);
    },
  },
  {
    id: "no-clickable-div",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /<(div|span)\b[^>]*\bonClick\b/,
    fix: 'Use a native <button type="button"> or <a href> instead of a clickable <div>/<span>.',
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
    fix: 'Add a meaningful alt attribute (or alt="" if purely decorative).',
  },
  {
    id: "no-100vw",
    severity: "MEDIUM",
    topic: "spacing",
    pattern: /(\b(?:min-)?width\s*:\s*100vw\b|\bw-screen\b|\bw-\[100vw\])/,
    fix: "Use width: 100% (w-full) instead of 100vw / w-screen, which includes scrollbar width and causes horizontal overflow or ~15px CLS.",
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
    fix: "Animate compositor properties (transform, opacity, clip-path) or grid-template-rows instead of layout properties.",
  },
  {
    id: "no-border-width-shift",
    severity: "MEDIUM",
    topic: "states",
    pattern: /\b(?:hover|focus|focus-visible|focus-within|active):border-(?:2|4|\[[2-9]px\])/,
    fix: "Never grow border-width on hover/focus/active (causes 2px CLS); use ring-*, box-shadow, outline, or a constant border width.",
    ignore: (line) => /(?:^|[\s"'])border-(?:2|4)\b/.test(line),
  },
  {
    id: "no-small-mobile-input",
    severity: "MEDIUM",
    topic: "accessibility",
    pattern: /<(input|textarea|select)\b[^>]*\btext-(xs|\[1[0-5](?:\.\d+)?px\])\b/i,
    fix: "Keep mobile form inputs >= 16px (text-base sm:text-sm) to prevent iOS Safari focus zoom.",
    ignore: (line) =>
      /\btext-base\b|\bsm:text-/.test(line) &&
      !/\btext-(?:xs|\[1[0-5](?:\.\d+)?px\])\b/.test(
        line
          .split(/\s+/)
          .filter((t) => !t.includes(":"))
          .join(" "),
      ),
  },
  {
    id: "no-vague-button-label",
    severity: "MEDIUM",
    topic: "copy",
    pattern: /<button\b[^>]*>\s*(OK|Submit|Click here|Yes|Confirm)\s*<\/button>/i,
    fix: "Use a specific verb + noun label (e.g. 'Save changes', 'Delete key') instead of generic copy.",
  },
  {
    id: "no-font-weight-shift",
    severity: "LOW",
    topic: "states",
    pattern: /\b(?:hover|focus-visible|active):font-(?:medium|semibold|bold|extrabold)\b/,
    fix: "Avoid changing font-weight on hover/active (widens glyphs and shifts neighbors); change color/background or reserve bold width in a 1/1 grid cell.",
  },
  {
    id: "no-off-scale-spacing",
    severity: "LOW",
    topic: "spacing",
    pattern:
      /\b(?:(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)-\[(\d+)px\]|(?:padding(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|margin(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|gap|row-gap|column-gap)\s*:\s*(?:\d+px\s+)*?(\d+)px)\b/,
    fix: "Snap arbitrary off-grid spacing/padding literals to the project's 4px/8px spacing scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64).",
    ignore: (_line, _all, _idx, m) => {
      const px = Number(m[1] ?? m[2]);
      return Number.isNaN(px) || SCALE_STEPS.has(px);
    },
  },
  {
    id: "no-off-scale-radius",
    severity: "LOW",
    topic: "surfaces",
    pattern: /\b(?:rounded-\[(\d+)px\]|border-radius\s*:\s*(\d+)px)\b/,
    fix: "Snap off-scale corner radii to the project's radius tokens (e.g. 4, 6, 8, 12, 16, 20, 24px) and compute nested corners concentrically (inner = outer - padding).",
    ignore: (_line, _all, _idx, m) => {
      const px = Number(m[1] ?? m[2]);
      return Number.isNaN(px) || RADIUS_STEPS.has(px);
    },
  },
  {
    id: "no-z-index-sprawl",
    severity: "LOW",
    topic: "antipatterns",
    pattern: /(\bz-index\s*:\s*\d{4,}\b|\bz-\[\d{4,}\])/,
    fix: "Replace magic z-index values (>= 1000) with a small, consistent layer scale (10–50).",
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
    fix: 'Add rel="noopener noreferrer" on target="_blank" links.',
  },
  {
    id: "no-ascii-ellipsis",
    severity: "LOW",
    topic: "copy",
    pattern: />[^<>{}]*[A-Za-z]\.\.\.[^<>{}]*</,
    fix: "Use the real typographic ellipsis character (…) instead of three dots (...) in UI copy.",
  },
];

const TW_RADIUS_PX: Record<string, number> = {
  "rounded-none": 0,
  "rounded-xs": 2,
  "rounded-sm": 4,
  rounded: 4,
  "rounded-md": 6,
  "rounded-lg": 8,
  "rounded-xl": 12,
  "rounded-2xl": 16,
  "rounded-3xl": 24,
  "rounded-4xl": 32,
  "rounded-full": 9999,
};

const TW_PAD_SCALE: Record<string, number> = {
  "0": 0,
  px: 1,
  "0.5": 2,
  "1": 4,
  "1.5": 6,
  "2": 8,
  "2.5": 10,
  "3": 12,
  "3.5": 14,
  "4": 16,
  "5": 20,
  "6": 24,
};

function parseTwRadius(classText: string): { token: string; px: number } | null {
  const tokens = classText.split(/\s+/);
  let found: { token: string; px: number } | null = null;
  for (const raw of tokens) {
    // Only base (unprefixed) utility classes define the resting box radius
    if (raw.includes(":")) continue;
    if (raw in TW_RADIUS_PX) {
      found = { token: raw, px: TW_RADIUS_PX[raw] };
      continue;
    }
    const arbPx = /^rounded-\[(\d+(?:\.\d+)?)px\]$/.exec(raw);
    if (arbPx) {
      found = { token: raw, px: Number(arbPx[1]) };
      continue;
    }
    const arbRem = /^rounded-\[(\d+(?:\.\d+)?)rem\]$/.exec(raw);
    if (arbRem) {
      found = { token: raw, px: Number(arbRem[1]) * 16 };
    }
  }
  return found;
}

function parseTwPadding(classText: string): { token: string; px: number } | null {
  const tokens = classText.split(/\s+/);
  let uniform: { token: string; px: number } | null = null;
  let pxVal: { token: string; px: number } | null = null;
  let pyVal: { token: string; px: number } | null = null;

  for (const raw of tokens) {
    if (raw.includes(":")) continue;
    const mScale = /^(p|px|py)-(px|\d+(?:\.5)?)$/.exec(raw);
    if (mScale && mScale[2] in TW_PAD_SCALE) {
      const val = { token: raw, px: TW_PAD_SCALE[mScale[2]] };
      if (mScale[1] === "p") uniform = val;
      else if (mScale[1] === "px") pxVal = val;
      else pyVal = val;
      continue;
    }
    const mArb = /^(p|px|py)-\[(\d+(?:\.\d+)?)px\]$/.exec(raw);
    if (mArb) {
      const val = { token: raw, px: Number(mArb[2]) };
      if (mArb[1] === "p") uniform = val;
      else if (mArb[1] === "px") pxVal = val;
      else pyVal = val;
    }
  }

  if (uniform && uniform.px >= 2 && uniform.px <= 24) return uniform;
  if (pxVal && pyVal) {
    const minPad = Math.min(pxVal.px, pyVal.px);
    const maxPad = Math.max(pxVal.px, pyVal.px);
    if (minPad >= 2 && maxPad <= 24) {
      return { token: `${pxVal.token} ${pyVal.token}`, px: minPad };
    }
  }
  return null;
}

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

/** Multi-line structural checks for concentric border-radii, textarea resize, and unsized images. */
function scanStructuralCraft(code: string, lines: string[]): AuditFinding[] {
  const out: AuditFinding[] = [];
  const lineAt = (offset: number) => {
    let ln = 1;
    for (let i = 0; i < offset && i < code.length; i++) {
      if (code.charCodeAt(i) === 10) ln++;
    }
    return ln;
  };

  // 1. Markup tag tree scan (JSX/TSX/HTML/Vue/Svelte/Astro)
  type StackFrame = {
    tag: string;
    radius: { token: string; px: number } | null;
    padding: { token: string; px: number } | null;
  };
  const stack: StackFrame[] = [];
  const tagRe = /<\/?([A-Za-z][\w.:-]*)(\s(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^{}]*\})*)?\s*(\/?)>/g;

  for (const m of code.matchAll(tagRe)) {
    const full = m[0];
    const tag = m[1];
    const attrs = m[2] ?? "";
    const selfClosing = m[3] === "/" || VOID_TAGS.has(tag.toLowerCase());
    const isClosing = full.startsWith("</");
    const idx = m.index ?? 0;

    if (isClosing) {
      for (let s = stack.length - 1; s >= 0; s--) {
        if (stack[s].tag === tag) {
          stack.length = s;
          break;
        }
      }
      continue;
    }

    // Extract static class / className strings from the opening tag
    const classParts: string[] = [];
    for (const cm of attrs.matchAll(/\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{"([^"]*)"\})/g)) {
      classParts.push(cm[1] ?? cm[2] ?? cm[3] ?? cm[4] ?? "");
    }
    const classText = classParts.join(" ");
    const radius = classText ? parseTwRadius(classText) : null;
    const padding = classText ? parseTwPadding(classText) : null;
    const tagLine = lineAt(idx);

    // Check concentric border radius against immediate parent frame
    const parent = stack.at(-1);
    if (
      parent?.radius &&
      parent.padding &&
      parent.radius.px >= 6 &&
      parent.radius.px < 9999 &&
      radius &&
      radius.px > 0 &&
      radius.px < 9999
    ) {
      const expectedInner = Math.max(0, parent.radius.px - parent.padding.px);
      // Flag when inner radius is equal to or greater than outer radius, or exceeds concentric target by > 2px
      if (radius.px >= parent.radius.px || radius.px > expectedInner + 2) {
        // Locate exact line of the inner radius token if multi-line tag
        const relOffset = full.indexOf(radius.token);
        const exactLine = relOffset >= 0 ? lineAt(idx + relOffset) : tagLine;
        out.push({
          rule: "no-pinched-nested-radius",
          severity: "MEDIUM",
          topic: "surfaces",
          line: exactLine,
          match: `${parent.radius.token} + ${parent.padding.token} -> ${radius.token}`,
          fix: `Align nested corners concentrically (inner = max(0, outer - padding)): parent is ${parent.radius.px}px with ${parent.padding.px}px inset, so inner radius should be ~${expectedInner}px instead of ${radius.px}px.`,
        });
      }
    }

    // Check styled <textarea> missing explicit resize control (resize-none / resize-y / field-sizing)
    if (
      tag === "textarea" &&
      classText.trim().length > 0 &&
      !/\bresize-(?:none|y|vertical)\b|\bfield-sizing-content\b/.test(classText) &&
      !/\bresize\s*:/.test(attrs)
    ) {
      out.push({
        rule: "no-uncontrolled-textarea-resize",
        severity: "LOW",
        topic: "surfaces",
        line: tagLine,
        match: lines[tagLine - 1]?.trim().slice(0, 80) ?? "<textarea>",
        fix: "Add resize-none (paired with auto-grow or min/max-height) or intentional resize-y so raw browser resize handles cannot break container alignment.",
      });
    }

    // Check <img> without intrinsic dimensions or explicit CSS box size (load CLS)
    if (
      tag.toLowerCase() === "img" &&
      !/\bwidth\s*=/.test(attrs) &&
      !/\bheight\s*=/.test(attrs) &&
      !/\bfill\b/.test(attrs) &&
      !/\b(?:aspect-|size-|h-\d|h-\[|w-\d|w-\[)/.test(classText) &&
      !/\bstyle\s*=/.test(attrs)
    ) {
      out.push({
        rule: "no-missing-img-dimensions",
        severity: "MEDIUM",
        topic: "states",
        line: tagLine,
        match: lines[tagLine - 1]?.trim().slice(0, 80) ?? "<img>",
        fix: "Set intrinsic width and height attributes (or aspect-ratio / explicit wrapper size) on <img> to eliminate load-time CLS.",
      });
    }

    if (!selfClosing) {
      stack.push({ tag, radius, padding });
    }
  }

  // 2. Plain CSS concentric radius check on related/nested selector pairs
  const cssBlockRe = /([^{}@]+)\{([^{}]*)\}/g;
  type CssBox = { selector: string; radiusPx: number; padPx: number | null; radiusLine: number };
  const cssBoxes: CssBox[] = [];

  for (const bm of code.matchAll(cssBlockRe)) {
    const selector = bm[1].trim();
    const body = bm[2];
    if (!selector || selector.startsWith("@") || selector.includes("//")) continue;
    const rMatch = /\bborder-radius\s*:\s*(\d+(?:\.\d+)?)px\b/.exec(body);
    if (!rMatch) continue;
    const radiusPx = Number(rMatch[1]);
    if (Number.isNaN(radiusPx) || radiusPx <= 0 || radiusPx >= 999) continue;

    const pMatch = /\bpadding\s*:\s*(\d+(?:\.\d+)?)px\b/.exec(body);
    const padPx = pMatch ? Number(pMatch[1]) : null;
    const bodyStart = (bm.index ?? 0) + bm[0].indexOf(body);
    const radiusLine = lineAt(bodyStart + (rMatch.index ?? 0));

    // Check against earlier parent selector (e.g. `.card` followed by `.card-inner`, `.card__body`, or `.card .panel`)
    for (let i = cssBoxes.length - 1; i >= Math.max(0, cssBoxes.length - 4); i--) {
      const prev = cssBoxes[i];
      if (prev.padPx === null || prev.padPx < 2 || prev.padPx > 24 || prev.radiusPx < 6) continue;
      const base = prev.selector.split(",")[0].trim();
      if (!base.startsWith(".")) continue;
      const isChildSelector =
        selector.startsWith(`${base} `) ||
        selector.startsWith(`${base} >`) ||
        selector.startsWith(`${base}-`) ||
        selector.startsWith(`${base}__`);
      if (isChildSelector) {
        const expected = Math.max(0, prev.radiusPx - prev.padPx);
        if (radiusPx >= prev.radiusPx || radiusPx > expected + 2) {
          out.push({
            rule: "no-pinched-nested-radius",
            severity: "MEDIUM",
            topic: "surfaces",
            line: radiusLine,
            match: `${base} (${prev.radiusPx}px, pad ${prev.padPx}px) -> ${selector} (${radiusPx}px)`,
            fix: `Align nested CSS border-radius concentrically (inner = max(0, outer - padding)): ${base} is ${prev.radiusPx}px with ${prev.padPx}px padding, so ${selector} should use ~${expected}px instead of ${radiusPx}px.`,
          });
          break;
        }
      }
    }

    cssBoxes.push({ selector, radiusPx, padPx, radiusLine });
  }

  return out;
}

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
      if (rule.ignore?.(line, lines, i, m)) continue;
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

  findings.push(...scanStructuralCraft(code, lines));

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
      'For deeper visual, concentric-inset, contrast, CLS, motion, and copy checks across the full component tree, run `polish` (or `polish` with `mode: "review"`).',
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
