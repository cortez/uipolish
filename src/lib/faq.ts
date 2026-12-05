import { DEFINITION } from "@/lib/seo/site";

// The questions people ask before using it. The home page, llms.txt and the
// FAQPage JSON-LD all read this list, so the answers can't drift apart.

export type Faq = {
  /** Heading id on the home page, so /#free opens that answer. */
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
      "The polish pass and design rules work on any frontend: React, Next.js, Vue, Svelte, plain HTML/CSS, Tailwind and others. Your agent edits your existing code in your own conventions. The React component library is optional.",
  },
  {
    id: "agents",
    question: "Which coding agents does it work with?",
    answer:
      "Claude Code, Cursor, Antigravity, Codex and any other agent that supports remote MCP servers. Agents without MCP can read the polish pass at /docs/polish, the full rules at /rules.md, /llms.txt, or the REST API at /openapi.json.",
  },
  {
    id: "components",
    question: "Do I have to install UI Polish components?",
    answer:
      "No. Running polish improves your existing UI in place without swapping your stack. Reach for UI Polish components only when you are building in React and want ready-made building blocks.",
  },
  {
    id: "disagree",
    question: "What if I disagree with one of the design rules?",
    answer:
      "Override it. The polish pass follows your project’s existing tokens and conventions, and every React component reads --ui-* CSS custom properties you can map onto your own palette or edit directly.",
  },
  {
    id: "accessibility",
    question: "Are the components accessible and dark-mode ready?",
    answer:
      "Yes. Interactive components are built on Base UI (@base-ui/react) and native elements, with full keyboard navigation, screen-reader announcements, 40px touch targets, reduced-motion handling, and light and dark color tokens.",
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
