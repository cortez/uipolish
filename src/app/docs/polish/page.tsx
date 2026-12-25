import type { Metadata } from "next";
import Link from "next/link";
import { CopyPage } from "@/components/copy-page";
import { inline } from "@/lib/markdown";
import { POLISH_STEPS } from "@/lib/polish";
import { JsonLd, docsLd } from "@/lib/seo/json-ld";
import { CONTENT_UPDATED, GITHUB_URL, pageMetadata } from "@/lib/seo/site";
import { ButtonLink } from "@/ui/button/button-link";
import site from "../../site.module.css";

export const dynamic = "force-static";

export const metadata: Metadata = pageMetadata({
  title: "Polish pass",
  description:
    "The 12 UI and UX checks UI Polish runs in one pass from your coding agent via MCP or the uipolish skill: inventory, consolidating primitives, layout and tables, typography, hierarchy and color, states and zero CLS, accessibility, motion, responsive, copy, second-pass review, and report.",
  path: "/docs/polish",
  type: "article",
});

const RULE_TOPICS = [...new Set(POLISH_STEPS.flatMap((step) => step.rules))];

export default function PolishGuidePage() {
  const ld = docsLd({
    path: "/docs/polish",
    headline: "UI Polish pass",
    description: "Twelve ordered UI and UX checks and fixes for coding agents.",
    dateModified: CONTENT_UPDATED,
    trail: [
      ["UI Polish", "/"],
      ["Polish pass", "/docs/polish"],
    ],
  });

  return (
    <article className={site.article}>
      <JsonLd nodes={ld} />
      <header className={site.hero}>
        <div className={site.docTop}>
          <Link href="/" className={site.footerLink}>
            ← UI Polish
          </Link>
          <CopyPage />
        </div>
        <div className={site.docIntro}>
          <h1 className={site.title}>Polish pass</h1>
          <p className={site.lede}>
            Twelve ordered UI and UX checks your coding agent runs in one pass via the <code>polish</code> MCP tool or{" "}
            <code>uipolish</code> skill, keeping your design system intact.
          </p>
        </div>
      </header>

      <section className={site.step} aria-labelledby="quickstart-heading">
        <h2 id="quickstart-heading" className={site.title}>
          Quickstart
        </h2>
        <ul className={site.list}>
          <li>
            Agent skill (Claude Code, Cursor, Codex, Antigravity, Copilot):{" "}
            <code>npx skills add cortez/uipolish</code>
          </li>
          <li>
            One-command repo setup (<code>.mcp.json</code> + local skill):{" "}
            <code>npx github:cortez/uipolish init</code>
          </li>
          <li>
            Remote MCP server (Streamable HTTP): <code>https://uipolish.com/mcp</code>
          </li>
          <li>
            Static 38-rule craft scanner (CLI &amp; CI): <code>npx github:cortez/uipolish --diff main</code>
          </li>
        </ul>
      </section>

      <ol className={site.steps}>
        {POLISH_STEPS.map((step) => (
          <li key={step.id} id={step.id} className={site.step}>
            <h2 className={site.title}>
              <a href={`#${step.id}`}>{step.title}</a>
            </h2>

            <p>{inline(step.summary)}</p>

            <div className={site.groups}>
              <div className={site.group}>
                <span className={site.groupLabel}>Check</span>
                <ul className={site.list}>
                  {step.checks.map((item, idx) => (
                    <li key={idx}>{inline(item)}</li>
                  ))}
                </ul>
              </div>

              <div className={site.group}>
                <span className={site.groupLabel}>Fix</span>
                <ul className={site.list}>
                  {step.fixes.map((item, idx) => (
                    <li key={idx}>{inline(item)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <section className={site.step} aria-labelledby="rules-heading">
        <h2 id="rules-heading" className={site.title}>
          Rule files
        </h2>
        <div className={site.actions}>
          {RULE_TOPICS.map((rule) => (
            <ButtonLink key={rule} href={`/rules/${rule}.md`}>
              {rule[0].toUpperCase() + rule.slice(1)}
            </ButtonLink>
          ))}
        </div>
      </section>

      <footer>
        <nav className={site.footer} aria-label="Agent files">
          <a href="/skill.md" className={site.footerLink}>
            skill.md
          </a>
          <a href="/rules.md" className={site.footerLink}>
            rules.md
          </a>
          <a href="/llms.txt" className={site.footerLink}>
            llms.txt
          </a>
          <a href="/openapi.json" className={site.footerLink}>
            openapi.json
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noopener" className={site.footerLink}>
            GitHub
          </a>
          <a
            href="https://glama.ai/mcp/connectors/com.uipolish/mcp"
            target="_blank"
            rel="noopener"
            className={site.footerLink}
          >
            Glama
          </a>
        </nav>
      </footer>
    </article>
  );
}
