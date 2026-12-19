import type { Metadata } from "next";
import { BrandMark } from "@/components/brand-mark";
import { CopyPage } from "@/components/copy-page";
import { inline } from "@/lib/markdown";
import { POLISH_STEPS } from "@/lib/polish";
import { JsonLd, docsLd } from "@/lib/seo/json-ld";
import { CONTENT_UPDATED, GITHUB_URL, pageMetadata } from "@/lib/seo/site";
import { ButtonLink } from "@/ui/button/button-link";
import home from "../../home.module.css";
import prose from "./prose.module.css";

export const dynamic = "force-static";

export const metadata: Metadata = pageMetadata({
  title: "Polish pass",
  description:
    "The 12 checks UI Polish runs from your coding agent via MCP or the uipolish skill: inventory, consolidating primitives, spacing, typography, color, states, accessibility, motion, responsive, copy, consistency, and report.",
  path: "/docs/polish",
  type: "article",
});

const RULE_TOPICS = [...new Set(POLISH_STEPS.flatMap((step) => step.rules))];

export default function PolishGuidePage() {
  const ld = docsLd({
    path: "/docs/polish",
    headline: "UI Polish pass",
    description: "Twelve ordered UI checks and fixes for coding agents.",
    dateModified: CONTENT_UPDATED,
    trail: [
      ["UI Polish", "/"],
      ["Polish pass", "/docs/polish"],
    ],
  });

  return (
    <article className={prose.article}>
      <JsonLd nodes={ld} />
      <header className={prose.hero}>
        <BrandMark />
        <h1 className={prose.statement}>Polish pass</h1>
        <p className={prose.lede}>
          Twelve ordered checks your coding agent runs via the <code>polish</code> MCP tool or{" "}
          <code>uipolish</code> skill, keeping your design system intact.
        </p>
        <div className={prose.actions}>
          <CopyPage />
        </div>
      </header>

      <ol className={prose.steps}>
        {POLISH_STEPS.map((step) => (
          <li key={step.id} id={step.id} className={prose.step}>
            <h2 className={prose.stepTitle}>
              <a href={`#${step.id}`}>{step.title}</a>
            </h2>

            <p>{inline(step.summary)}</p>

            <div className={prose.groups}>
              <div className={prose.group}>
                <span>Check</span>
                <ul className={prose.list}>
                  {step.checks.map((item, idx) => (
                    <li key={idx}>{inline(item)}</li>
                  ))}
                </ul>
              </div>

              <div className={prose.group}>
                <span>Fix</span>
                <ul className={prose.list}>
                  {step.fixes.map((item, idx) => (
                    <li key={idx}>{inline(item)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <section className={prose.step} aria-labelledby="rules-heading">
        <h2 id="rules-heading" className={prose.stepTitle}>
          Rule files
        </h2>
        <div className={prose.homeActions}>
          {RULE_TOPICS.map((rule) => (
            <ButtonLink key={rule} href={`/rules/${rule}.md`} variant="secondary">
              {rule[0].toUpperCase() + rule.slice(1)}
            </ButtonLink>
          ))}
        </div>
      </section>

      <footer className={prose.footer}>
        <nav className={home.endpoints} aria-label="Agent files">
          <a href="/skill.md" className={home.endpoint}>
            skill.md
          </a>
          <a href="/llms.txt" className={home.endpoint}>
            llms.txt
          </a>
          <a href="/openapi.json" className={home.endpoint}>
            openapi.json
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noopener" className={home.endpoint}>
            GitHub
          </a>
          <a
            href="https://glama.ai/mcp/connectors/com.uipolish/mcp"
            target="_blank"
            rel="noopener"
            className={home.endpoint}
          >
            Glama
          </a>
        </nav>
      </footer>
    </article>
  );
}
