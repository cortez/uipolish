// Unified zero-dependency, zero-I/O static frontend craft scanner shared by
// both the remote/stdio MCP `audit_code` tool (`src/lib/audit.ts`) and the
// `uipolish` CLI (`bin/uipolish.mjs`). Change a rule once and every surface follows.

export const SEVERITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };

const SCALE_STEPS = new Set([
  0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96, 112, 128,
]);

const RADIUS_STEPS = new Set([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 9999]);

export const LINE_RULES = [
  {
    id: "no-zoom-lock",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /\b(user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?)\b/i,
    fix: "Remove pinch-zoom locks so mobile users can zoom freely; fix iOS focus zoom by keeping inputs >= 16px.",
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
    pattern: /<(div|span)\b[^>]*(?:\bonclick\b|\bonClick\b|@click\b|\bon:click\b)/,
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
    ignore: (line) => /\{\s*\.\.\.|\bv-bind\s*=/.test(line),
  },
  {
    id: "no-blocked-paste",
    severity: "HIGH",
    topic: "states",
    pattern: /(\bonPaste\s*=\s*\{[^}]*preventDefault\s*\(|\bonpaste\s*=\s*["'][^"']*return\s+false)/i,
    fix: "Never block paste on inputs; password managers, OTP codes, and assistive tools rely on paste.",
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
    id: "no-ease-in-ui",
    severity: "MEDIUM",
    topic: "motion",
    pattern:
      /(?:\b(?:transition|animation)(?:-timing-function)?\s*:[^;{]*\bease-in\b(?!-)|\bclass(?:Name)?\s*=\s*["'{`][^"'}`]*\bease-in\b(?!-))/,
    fix: "Avoid ease-in on UI transitions (stalls at the start right when users watch); use a custom ease-out curve such as cubic-bezier(0.23, 1, 0.32, 1).",
    ignore: (line) => /--[\w-]*exit[\w-]*\s*:/.test(line),
  },
  {
    id: "no-hash-button-link",
    severity: "MEDIUM",
    topic: "accessibility",
    pattern: /<a\b[^>]*\bhref\s*=\s*["'](?:#|javascript:\s*void\(0\)\s*;?)["'][^>]*>/i,
    fix: 'Use <button type="button"> for actions instead of <a href="#">, which jumps scroll and misleads keyboard/screen-reader users.',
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
    pattern: /<button\b[^>]*>\s*(OK|Submit|Click here|Click me|Yes|Confirm|Let['’]s go!?)\s*<\/button>/i,
    fix: "Use a specific verb + noun label (e.g. 'Save changes', 'Upload files', 'Delete key') instead of generic or cute copy.",
  },
  {
    id: "no-font-weight-shift",
    severity: "LOW",
    topic: "states",
    pattern:
      /\b(?:hover|focus-visible|active|aria-selected|data-\[(?:state=active|selected|active)[^\]]*\]):font-(?:medium|semibold|bold|extrabold)\b/,
    fix: "Avoid changing font-weight on hover/active/selection (widens glyphs and shifts neighbors); change color/background or reserve bold width in a 1/1 grid cell.",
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
    id: "no-placeholder-lorem-copy",
    severity: "MEDIUM",
    topic: "copy",
    pattern: /\blorem\s+ipsum\b/i,
    fix: "Replace placeholder 'Lorem ipsum' copy with realistic, domain-accurate UI text before shipping.",
    ignore: (line) => /\{\s*\/\*/.test(line),
  },
  {
    id: "no-heavy-backdrop-blur",
    severity: "LOW",
    topic: "surfaces",
    pattern:
      /(?:\bbackdrop-blur-(?:2xl|3xl)\b|\b(?:-webkit-)?backdrop-filter\s*:[^;]*\bblur\(\s*(?:2[4-9]|[3-9]\d|\d{3,})px\s*\))/,
    fix: "Cap UI backdrop blur around 8–16px (backdrop-blur-sm / backdrop-blur-md) to avoid 60/120Hz GPU paint stalls, and add an opaque fallback under prefers-reduced-transparency.",
  },
  {
    id: "no-ascii-ellipsis",
    severity: "LOW",
    topic: "copy",
    pattern: />[^<>{}]*[A-Za-z]\.\.\.[^<>{}]*</,
    fix: "Use the real typographic ellipsis character (…) instead of three dots (...) in UI copy.",
  },
  {
    id: "no-colored-accent-stripe",
    severity: "LOW",
    topic: "surfaces",
    pattern:
      /<(?:div|li|article|section|aside)\b[^>]*\bclass(?:Name)?\s*=\s*["'{`][^"'}`]*(?:\bborder-(?:l|s)-(?:[248]|\[[2-9]px\])\b[^"'}`]*\bborder-(?:l-|s-)?(?:blue|indigo|violet|purple|fuchsia|pink|rose|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky)-\d{2,3}\b|\bborder-(?:l-|s-)?(?:blue|indigo|violet|purple|fuchsia|pink|rose|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky)-\d{2,3}\b[^"'}`]*\bborder-(?:l|s)-(?:[248]|\[[2-9]px\])\b)/,
    fix: "Avoid decorative colored left accent borders on cards and list rows; build hierarchy with typography and spacing, reserving status color strictly for exceptions.",
  },
];

const TW_RADIUS_PX = {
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

const TW_PAD_SCALE = {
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

const TW_HEIGHT_PX = {
  "h-4": 16,
  "h-5": 20,
  "h-6": 24,
  "h-7": 28,
  "h-8": 32,
  "h-9": 36,
  "h-10": 40,
  "h-11": 44,
  "h-12": 48,
};

const PX_TO_TW_PE = {
  2: "pe-0.5",
  4: "pe-1",
  6: "pe-1.5",
  8: "pe-2",
  10: "pe-2.5",
  12: "pe-3",
};

const LANDMARK_SHELLS = new Set(["header", "nav", "aside", "section", "main", "footer"]);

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

function parseSuppressedRules(lines, oneBasedLine) {
  const idx = oneBasedLine - 1;
  const check = [lines[idx] ?? "", idx > 0 ? (lines[idx - 1] ?? "") : ""];
  const rules = new Set();
  for (const text of check) {
    const m = /uipolish-ignore(?:\s+([a-z0-9_,\s-]+))?/i.exec(text);
    if (!m) continue;
    const list = (m[1] ?? "")
      .replace(/\*\/|-->|\}/g, "")
      .split(/[,\s]+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.startsWith("no-"));
    if (list.length === 0) return "*";
    for (const r of list) rules.add(r);
  }
  return rules;
}

function isRuleSuppressed(lines, oneBasedLine, ruleId) {
  const sup = parseSuppressedRules(lines, oneBasedLine);
  return sup === "*" || sup.has(ruleId);
}

function parseTwRadius(classText) {
  const tokens = classText.split(/\s+/);
  let found = null;
  for (const raw of tokens) {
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

function parseTwPadding(classText) {
  const tokens = classText.split(/\s+/);
  let uniform = null;
  let pxVal = null;
  let pyVal = null;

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

function parseTwBoxBar(classText) {
  const tokens = classText.split(/\s+/);
  let height = null;
  let inlineEndPad = null;
  let hasExplicitEndOverride = false;

  for (const raw of tokens) {
    if (raw.includes(":")) continue;
    if (raw in TW_HEIGHT_PX) {
      height = { token: raw, px: TW_HEIGHT_PX[raw] };
      continue;
    }
    const arbH = /^h-\[(\d+(?:\.\d+)?)px\]$/.exec(raw);
    if (arbH) {
      height = { token: raw, px: Number(arbH[1]) };
      continue;
    }
    const mPad = /^(p|px|pr|pe)-(px|\d+(?:\.5)?)$/.exec(raw);
    if (mPad && mPad[2] in TW_PAD_SCALE) {
      if (mPad[1] === "pr" || mPad[1] === "pe") hasExplicitEndOverride = true;
      inlineEndPad = { token: raw, px: TW_PAD_SCALE[mPad[2]] };
      continue;
    }
    const mArbPad = /^(p|px|pr|pe)-\[(\d+(?:\.\d+)?)px\]$/.exec(raw);
    if (mArbPad) {
      if (mArbPad[1] === "pr" || mArbPad[1] === "pe") hasExplicitEndOverride = true;
      inlineEndPad = { token: raw, px: Number(mArbPad[2]) };
    }
  }
  return { height, inlineEndPad, hasExplicitEndOverride };
}

const JS_HEADER_RE =
  /[=()]|\b(?:function|const|let|var|return|if|else|for|while|switch|case|export|import|class|interface|type|try|catch)\b/;

function extractCssOnlySource(code) {
  if (/<style\b[^>]*>[\s\S]*?<\/style>/i.test(code)) {
    const chars = Array.from(code, (ch) => (ch === "\n" ? "\n" : " "));
    for (const m of code.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      const full = m[0];
      const inner = m[1] ?? "";
      const innerStart = (m.index ?? 0) + full.indexOf(inner);
      for (let i = 0; i < inner.length; i++) {
        chars[innerStart + i] = inner[i];
      }
    }
    return chars.join("");
  }
  return code
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (m) => m.replace(/[^\n]/g, " "))
    .replace(/<\/?[A-Za-z][\w.:-]*(?:\s(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^{}]*\})*)?\s*\/?>/g, (m) =>
      m.replace(/[^\n]/g, " "),
    );
}

function scanCssBlocks(code, lineAt) {
  const stripped = extractCssOnlySource(code)
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[\s;{])\/\/[^\n]*/gm, (m) => m.replace(/[^\n]/g, " "));
  const blocks = [];
  const stack = [];
  let buf = "";
  let blockStart = 0;
  let paren = 0;

  for (let i = 0; i < stripped.length; i++) {
    const ch = stripped[i];
    if (ch === "(") paren++;
    else if (ch === ")") paren = Math.max(0, paren - 1);
    if (paren > 0) {
      buf += ch;
      continue;
    }
    if (ch === "{") {
      const header = buf.trim();
      stack.push({ header, decls: [], startOffset: i + 1, headerOffset: blockStart + Math.max(0, buf.search(/\S/)) });
      buf = "";
      blockStart = i + 1;
    } else if (ch === ";" || ch === "}") {
      const text = buf.trim();
      const top = stack.at(-1);
      if (top && text && !text.startsWith("@") && !text.startsWith("//")) {
        const colon = text.indexOf(":");
        if (colon > 0) {
          top.decls.push({
            prop: text.slice(0, colon).trim().toLowerCase(),
            value: text.slice(colon + 1).trim(),
            line: lineAt(blockStart + Math.max(0, buf.search(/\S/))),
          });
        }
      }
      buf = "";
      blockStart = i + 1;
      if (ch === "}" && stack.length) {
        const closed = stack.pop();
        if (
          closed &&
          closed.header &&
          !closed.header.startsWith("@") &&
          !closed.header.includes("//") &&
          !JS_HEADER_RE.test(closed.header) &&
          closed.decls.length
        ) {
          const mediaChain = stack.filter((s) => s.header.startsWith("@media")).map((s) => s.header);
          blocks.push({
            selector: closed.header,
            decls: closed.decls,
            mediaChain,
            line: lineAt(closed.headerOffset),
          });
        }
      }
    } else {
      buf += ch;
    }
  }
  return blocks;
}

function scanStructuralCraft(code, lines) {
  const out = [];
  const lineAt = (offset) => {
    let ln = 1;
    for (let i = 0; i < offset && i < code.length; i++) {
      if (code.charCodeAt(i) === 10) ln++;
    }
    return ln;
  };

  // 1. Single-element icon-only <button> checks (missing accessible label & non-square asymmetric padding)
  const iconBtnRe =
    /<button\b((?:[^>"'{]|"[^"]*"|'[^']*'|\{[^{}]*\})*)>\s*(?:<svg\b[\s\S]*?<\/svg>|<[A-Z][\w.]*(?:Icon|Mark|Glyph)\b(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^{}]*\})*\/?>)\s*<\/button>/g;
  for (const ibm of code.matchAll(iconBtnRe)) {
    const btnAttrs = ibm[1] ?? "";
    const btnLine = lineAt(ibm.index ?? 0);
    if (!/\baria-label(?:ledby)?\s*=|\btitle\s*=|\{\s*\.\.\.|\bv-bind\s*=/i.test(btnAttrs)) {
      out.push({
        rule: "no-icon-button-missing-label",
        severity: "HIGH",
        topic: "accessibility",
        line: btnLine,
        match: lines[btnLine - 1]?.trim().slice(0, 80) ?? "<button><svg /></button>",
        fix: 'Add a concise aria-label naming the action (e.g. aria-label="Close dialog") on icon-only buttons.',
      });
    }
    const btnClassParts = [];
    for (const cm of btnAttrs.matchAll(/\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{"([^"]*)"\})/g)) {
      btnClassParts.push(cm[1] ?? cm[2] ?? cm[3] ?? cm[4] ?? "");
    }
    const btnClassText = btnClassParts.join(" ");
    if (btnClassText && !/\b(?:size-|aspect-square|w-\d|w-\[)/.test(btnClassText)) {
      let pxPad = null;
      let pyPad = null;
      for (const raw of btnClassText.split(/\s+/)) {
        if (raw.includes(":")) continue;
        const mPad = /^(px|py)-(px|\d+(?:\.5)?)$/.exec(raw);
        if (mPad && mPad[2] in TW_PAD_SCALE) {
          if (mPad[1] === "px") pxPad = { token: raw, px: TW_PAD_SCALE[mPad[2]] };
          else pyPad = { token: raw, px: TW_PAD_SCALE[mPad[2]] };
        }
      }
      if (pxPad && pyPad && Math.abs(pxPad.px - pyPad.px) >= 4) {
        out.push({
          rule: "no-non-square-icon-button",
          severity: "MEDIUM",
          topic: "spacing",
          line: btnLine,
          match: `${pxPad.token} ${pyPad.token} on icon-only <button>`,
          fix: "Size icon-only buttons as exact 1:1 squares or circles (e.g. size-9, h-9 w-9, or uniform p-2) matching sibling control height rather than asymmetric px/py text-button padding.",
        });
      }
    }
  }

  // 2. Markup tag tree scan (JSX/TSX/HTML/Vue/Svelte/Astro)
  const stack = [];
  const tagRe = /<\/?([A-Za-z][\w.:-]*)(\s(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^{}]*\})*)?\s*(\/?)>/g;

  for (const m of code.matchAll(tagRe)) {
    const full = m[0];
    const tag = m[1];
    const lowerTag = tag.toLowerCase();
    const attrs = m[2] ?? "";
    const selfClosing = m[3] === "/" || VOID_TAGS.has(lowerTag);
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

    const classParts = [];
    for (const cm of attrs.matchAll(/\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{"([^"]*)"\})/g)) {
      classParts.push(cm[1] ?? cm[2] ?? cm[3] ?? cm[4] ?? "");
    }
    const classText = classParts.join(" ");
    const radius = classText ? parseTwRadius(classText) : null;
    const padding = classText ? parseTwPadding(classText) : null;
    const boxBar = classText ? parseTwBoxBar(classText) : { height: null, inlineEndPad: null, hasExplicitEndOverride: false };
    const tagLine = lineAt(idx);
    const isInteractiveNative = tag === "button" || (tag === "a" && /\bhref\s*=/.test(attrs));
    const isModalShell = lowerTag === "dialog" || tag === "Modal" || tag === "Dialog";
    const hasSpread = /\{\s*\.\.\.|\bv-bind\s*=/i.test(attrs);
    const hasClick = /(?:\bonclick\b|\bonClick\b|@click\b|\bon:click\b)/.test(attrs);

    // Nested modal / dialog elements (<dialog>, <Modal>, or <Dialog> inside an open modal shell)
    if (isModalShell) {
      const modalAncestor = stack.find((f) => f.isModalShell);
      if (modalAncestor) {
        out.push({
          rule: "no-nested-modal",
          severity: "MEDIUM",
          topic: "states",
          line: tagLine,
          match: `<${tag}> nested inside <${modalAncestor.tag}>`,
          fix: "Never nest a modal dialog inside another modal; handle secondary selection inline (combobox/tokens, expandable section, or step swap) or promote the flow to a route or drawer.",
        });
      }
    }

    // Nested native interactive elements (<button> or <a href> inside <button> or <a href>)
    if (isInteractiveNative) {
      const interactiveAncestor = stack.find((f) => f.isInteractiveNative);
      if (interactiveAncestor) {
        out.push({
          rule: "no-nested-interactive",
          severity: "HIGH",
          topic: "accessibility",
          line: tagLine,
          match: `<${tag}> nested inside <${interactiveAncestor.tag}>`,
          fix: "Never nest <button> or <a href> inside another clickable element; use a static card container with a stretched ::after primary link and z-index: 1 on secondary actions.",
        });
      }
    }

    // <div|span role="button" onClick=...> missing keyboard focus or Enter/Space handler
    if (
      (lowerTag === "div" || lowerTag === "span") &&
      /\brole\s*=\s*["']button["']/i.test(attrs) &&
      hasClick &&
      !hasSpread &&
      (!/\btab[Ii]ndex\s*=/.test(attrs) || !/(?:\bonkey(?:down|up|press)\b|@key(?:down|up|press)\b|\bon:key(?:down|up|press)\b)/i.test(attrs))
    ) {
      out.push({
        rule: "no-fake-button-missing-keyboard",
        severity: "HIGH",
        topic: "accessibility",
        line: tagLine,
        match: lines[tagLine - 1]?.trim().slice(0, 80) ?? `<${tag} role="button" onClick={...}>`,
        fix: 'Prefer a native <button type="button">; if role="button" is required, add tabIndex={0} and an Enter/Space onKeyDown handler.',
      });
    }

    // Native <input> without any label association (no <label> ancestor, no id, no aria-label/labelledby)
    if (
      tag === "input" &&
      !/\btype\s*=\s*["']?(?:hidden|submit|button|reset|image)\b/i.test(attrs) &&
      !/\b(?:id|aria-label|aria-labelledby|title)\s*=|\{\s*id\s*\}/i.test(attrs) &&
      !/\baria-hidden\s*=\s*["'{]?true\b/i.test(attrs) &&
      !hasSpread &&
      !stack.some((f) => f.tag.toLowerCase() === "label")
    ) {
      out.push({
        rule: "no-unlabeled-input",
        severity: "HIGH",
        topic: "accessibility",
        line: tagLine,
        match: lines[tagLine - 1]?.trim().slice(0, 80) ?? "<input />",
        fix: 'Pair every <input> with a <label htmlFor="..."> + matching id (or wrap in <label>, or add aria-label on self-evident search/filter fields); placeholders vanish once typed.',
      });
    }

    // Unconditional Tailwind scroll-smooth without motion-reduce:scroll-auto
    if (classText && /(?:^|\s)scroll-smooth(?:\s|$)/.test(classText) && !/\bmotion-reduce:scroll-auto\b/.test(classText)) {
      out.push({
        rule: "no-scroll-smooth-unreduced",
        severity: "LOW",
        topic: "motion",
        line: tagLine,
        match: "scroll-smooth without motion-reduce:scroll-auto",
        fix: "Add motion-reduce:scroll-auto alongside scroll-smooth so smooth scrolling honors prefers-reduced-motion: reduce.",
      });
    }

    // Action <button onClick=...> inside <form> missing explicit type="button"
    if (tag === "button" && hasClick && !/\btype\s*=/.test(attrs) && !hasSpread && stack.some((f) => f.tag === "form")) {
      out.push({
        rule: "no-form-button-missing-type",
        severity: "MEDIUM",
        topic: "accessibility",
        line: tagLine,
        match: lines[tagLine - 1]?.trim().slice(0, 80) ?? "<button onClick={...}>",
        fix: 'Add type="button" on non-submit buttons inside <form> so clicking them does not trigger an accidental form submit.',
      });
    }

    // Concentric border-radius check against immediate parent frame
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
      if (radius.px >= parent.radius.px || radius.px > expectedInner + 2) {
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

    // 3-sided inset check on inner <kbd>, <button>, or badge inside a fixed-height bar/input shell
    if (
      parent &&
      !LANDMARK_SHELLS.has(parent.tag.toLowerCase()) &&
      parent.boxBar?.height &&
      parent.boxBar.height.px >= 32 &&
      parent.boxBar.height.px <= 48 &&
      parent.boxBar.inlineEndPad &&
      !parent.boxBar.hasExplicitEndOverride &&
      (lowerTag === "kbd" || lowerTag === "button") &&
      boxBar.height &&
      boxBar.height.px >= 16 &&
      boxBar.height.px < parent.boxBar.height.px
    ) {
      const outerH = parent.boxBar.height.px;
      const innerH = boxBar.height.px;
      const expectedInset = (outerH - innerH) / 2;
      const actualEndPad = parent.boxBar.inlineEndPad.px;
      if (expectedInset >= 2 && expectedInset <= 10 && actualEndPad - expectedInset >= 4) {
        const peToken = PX_TO_TW_PE[expectedInset] ?? `pe-[${expectedInset}px]`;
        out.push({
          rule: "no-lopsided-3-sided-inset",
          severity: "MEDIUM",
          topic: "spacing",
          line: tagLine,
          match: `${parent.boxBar.height.token} ${parent.boxBar.inlineEndPad.token} -> <${tag} ${boxBar.height.token}>`,
          fix: `Equalize 3-sided inset clearance (inlineInset = (outerHeight - innerHeight) / 2): top/bottom gap is ${expectedInset}px ((${outerH}px - ${innerH}px) / 2), so add ${peToken} on the parent instead of leaving ${actualEndPad}px (${parent.boxBar.inlineEndPad.token}) trailing space.`,
        });
      }
    }

    // Styled <textarea> missing explicit resize control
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

    // <img> without intrinsic dimensions or explicit CSS box size (load CLS)
    if (
      lowerTag === "img" &&
      !/\bwidth\s*=/.test(attrs) &&
      !/\bheight\s*=/.test(attrs) &&
      !/\bfill\b/.test(attrs) &&
      !/\b(?:aspect-|size-|h-\d|h-\[|w-\d|w-\[)/.test(classText) &&
      !/\bstyle\s*=/.test(attrs) &&
      !/\{\s*\.\.\./.test(attrs)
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
      stack.push({ tag, radius, padding, boxBar, isInteractiveNative, isModalShell });
    }
  }

  // 3. CSS block structural checks (concentric radii, :hover-only transitions, body user-select: none, ungated hover lift/scale, unreduced smooth scroll)
  const cssBlocks = scanCssBlocks(code, lineAt);
  const cssBoxes = [];
  const selectorsWithTransition = new Set();
  const hasReducedMotionScrollReset = /prefers-reduced-motion[\s\S]*?scroll-behavior\s*:\s*auto/.test(code);

  for (const blk of cssBlocks) {
    const hasTransition = blk.decls.some((d) => d.prop === "transition" || d.prop === "transition-property");
    if (hasTransition && !/:hover\b/.test(blk.selector)) {
      for (const part of blk.selector.split(",")) {
        selectorsWithTransition.add(part.trim());
      }
    }
  }

  for (const blk of cssBlocks) {
    const { selector, decls, mediaChain } = blk;

    // scroll-behavior: smooth without @media (prefers-reduced-motion: reduce) reset
    const sbDecl = decls.find((d) => d.prop === "scroll-behavior" && /^smooth\b/.test(d.value));
    if (sbDecl && !hasReducedMotionScrollReset && !mediaChain.some((m) => /prefers-reduced-motion\s*:\s*no-preference/.test(m))) {
      out.push({
        rule: "no-scroll-smooth-unreduced",
        severity: "LOW",
        topic: "motion",
        line: sbDecl.line,
        match: `${selector} { scroll-behavior: smooth }`,
        fix: "Reset scroll-behavior: auto inside @media (prefers-reduced-motion: reduce) whenever scroll-behavior: smooth is set.",
      });
    }

    // body / html user-select: none
    if (/^(?:html|body|html\s*,\s*body|body\s*,\s*html)$/.test(selector)) {
      const usDecl = decls.find((d) => (d.prop === "user-select" || d.prop === "-webkit-user-select") && /^none\b/.test(d.value));
      if (usDecl) {
        out.push({
          rule: "no-body-user-select-none",
          severity: "MEDIUM",
          topic: "accessibility",
          line: usDecl.line,
          match: `${selector} { ${usDecl.prop}: ${usDecl.value} }`,
          fix: "Never set user-select: none on html or body (blocks copying text, IDs, and errors); scope it strictly to interactive controls.",
        });
      }
    }

    // :hover-only transition & ungated hover lift/scale
    if (/:hover\b/.test(selector)) {
      const baseCandidate = selector.split(",")[0].replace(/:hover\b/g, "").trim();
      const trDecl = decls.find((d) => d.prop === "transition" || d.prop === "transition-property");
      if (trDecl && !/^none\b/.test(trDecl.value) && !selectorsWithTransition.has(baseCandidate)) {
        out.push({
          rule: "no-hover-only-transition",
          severity: "MEDIUM",
          topic: "motion",
          line: trDecl.line,
          match: `${selector} { ${trDecl.prop}: ${trDecl.value} }`,
          fix: "Declare transition on the base selector instead of :hover alone so pointer-leave animates smoothly rather than snapping back.",
        });
      }

      const gatedHover = mediaChain.some((m) => /\bhover\s*:\s*hover\b/.test(m));
      if (!gatedHover) {
        const liftDecl = decls.find(
          (d) =>
            (d.prop === "transform" && /\b(?:translateY|translate3d|scale)\s*\(/.test(d.value)) ||
            (d.prop === "scale" && !/^none|^1(?:\.0+)?$/.test(d.value)),
        );
        if (liftDecl) {
          out.push({
            rule: "no-ungated-hover-transform",
            severity: "LOW",
            topic: "motion",
            line: liftDecl.line,
            match: `${selector} { ${liftDecl.prop}: ${liftDecl.value} }`,
            fix: "Gate hover transforms behind @media (hover: hover) and (pointer: fine) so touch taps do not stick, and avoid lifting/scaling static cards.",
          });
        }
      }
    }

    // Plain CSS concentric radius check on related/nested selector pairs
    const rDecl = decls.find((d) => d.prop === "border-radius");
    const rMatch = rDecl ? /^(\d+(?:\.\d+)?)px\b/.exec(rDecl.value) : null;
    if (!rMatch) continue;
    const radiusPx = Number(rMatch[1]);
    if (Number.isNaN(radiusPx) || radiusPx <= 0 || radiusPx >= 999) continue;

    const pDecl = decls.find((d) => d.prop === "padding");
    const pMatch = pDecl ? /^(\d+(?:\.\d+)?)px\b/.exec(pDecl.value) : null;
    const padPx = pMatch ? Number(pMatch[1]) : null;
    const radiusLine = rDecl.line;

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

export function auditCode(code) {
  const lines = code.split(/\r?\n/);
  const rawFindings = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.length > 4000) continue;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) continue;

    for (const rule of LINE_RULES) {
      const m = rule.pattern.exec(line);
      if (!m) continue;
      if (rule.ignore?.(line, lines, i, m)) continue;
      rawFindings.push({
        rule: rule.id,
        severity: rule.severity,
        topic: rule.topic,
        line: i + 1,
        match: m[0].trim().slice(0, 80),
        fix: rule.fix,
      });
    }
  }

  rawFindings.push(...scanStructuralCraft(code, lines));

  const seen = new Set();
  const findings = [];
  for (const f of rawFindings) {
    if (isRuleSuppressed(lines, f.line, f.rule)) continue;
    const key = `${f.rule}:${f.line}:${f.match}`;
    if (seen.has(key)) continue;
    seen.add(key);
    findings.push(f);
  }
  findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.line - b.line);
  return findings;
}

export function auditFiles(entries) {
  const results = [];
  for (const entry of entries) {
    const file = (entry.filename || "snippet").trim() || "snippet";
    for (const f of auditCode(entry.code || "")) {
      results.push({ file, ...f });
    }
  }
  results.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      a.file.localeCompare(b.file) ||
      a.line - b.line,
  );
  return results;
}

export function formatAuditMarkdown(code, filename) {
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

export function formatBatchAuditMarkdown(entries) {
  if (entries.length === 1) {
    return formatAuditMarkdown(entries[0].code, entries[0].filename);
  }
  const findings = auditFiles(entries);
  if (findings.length === 0) {
    return [
      `# UI Polish batch audit (${entries.length} files)`,
      "",
      `Scanned **${entries.length}** files — no deterministic craft defects detected by the static rules.`,
      "",
      'For deeper visual, concentric-inset, contrast, CLS, motion, and copy checks across the full component tree, run `polish` (or `polish` with `mode: "review"`).',
    ].join("\n");
  }

  const counts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const f of findings) counts[f.severity]++;
  const topics = [...new Set(findings.map((f) => f.topic))];

  const rows = findings.map(
    (f) =>
      `| \`${f.severity}\` | \`${f.file}:${f.line}\` | \`${f.rule}\` | \`${f.match.replace(/\|/g, "\\|").replace(/`/g, "'")}\` | ${f.fix} |`,
  );

  return [
    `# UI Polish batch audit (${entries.length} files)`,
    "",
    `Found **${findings.length}** issue${findings.length === 1 ? "" : "s"} across **${entries.length}** files (${counts.HIGH} high, ${counts.MEDIUM} medium, ${counts.LOW} low).`,
    "",
    "| Severity | Location | Rule | Found | Fix |",
    "| --- | --- | --- | --- | --- |",
    ...rows,
    "",
    `Load full rules: \`get_rules({ topics: ${JSON.stringify(topics)} })\``,
  ].join("\n");
}
