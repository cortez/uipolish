import { DEFINITION } from "@/lib/seo/site";

export type Faq = {
  id: string;
  question: string;
  answer: string;
};

const FAQ_ITEMS: Faq[] = [
  {
    id: "what",
    question: "What is UI Polish?",
    answer: `${DEFINITION} It lives at uipolish.com.`,
  },
  {
    id: "free",
    question: "Is it free?",
    answer:
      "Yes. It’s MIT-licensed, for personal, commercial and client work. The source is at github.com/cortez/uipolish.",
  },
  {
    id: "frameworks",
    question: "Which frameworks does it work with?",
    answer:
      "Any frontend stack: React, Next.js, Vue, Svelte, Astro, Remix, Solid, Angular, Tailwind CSS, CSS Modules, or plain HTML/CSS. Your agent edits your existing code in your own conventions without introducing a new library.",
  },
  {
    id: "agents",
    question: "Which coding agents does it work with?",
    answer:
      "Claude Code, Cursor, Antigravity, Codex, GitHub Copilot, VS Code, Windsurf, Gemini CLI, Cline, Roo Code, OpenCode, and any agent supporting Agent Skills (`npx skills add cortez/uipolish` or `npx github:cortez/uipolish init`) or MCP (`https://uipolish.com/mcp`, or `npx github:cortez/uipolish mcp` offline). You can also run the 40-rule static CLI scanner directly (`npx github:cortez/uipolish`) or read `/skill.md`, `/docs/polish.md`, `/rules.md`, `/llms.txt`, and `/openapi.json`.",
  },
  {
    id: "brand",
    question: "Will it overwrite my design system or brand?",
    answer:
      "No. UI Polish explicitly preserves your palette, fonts, corner radii, and component library. Run it once to upgrade your shared primitives, clarify visual hierarchy and UX control flows, and fix universal craft defects: concentric geometry, spacing, typography, contrast, zero CLS, states, accessibility, fail-safe motion, responsive layout and copy.",
  },
  {
    id: "contribute",
    question: "How do I report a bug or suggest a change?",
    answer:
      "Open an issue or pull request at github.com/cortez/uipolish with the browser, steps to reproduce, or what you’re building.",
  },
];

export async function getFaq(): Promise<Faq[]> {
  return FAQ_ITEMS;
}
