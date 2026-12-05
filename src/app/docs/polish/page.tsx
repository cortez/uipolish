import type { Metadata } from "next";
import { CopyPage } from "@/components/copy-page";
import { Markdown } from "@/lib/markdown";
import { DEFAULT_POLISH_PASS } from "@/lib/polish";
import { JsonLd, docsLd } from "@/lib/seo/json-ld";
import { CONTENT_UPDATED, pageMetadata } from "@/lib/seo/site";
import site from "../../site.module.css";
import prose from "../[name]/component.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Polish pass",
  description:
    "The ordered frontend polish pass UI Polish runs from your coding agent: inventory, spacing, typography, color and contrast, states, accessibility, motion, responsive, copy, consistency and report.",
  path: "/docs/polish",
  type: "article",
});

export default function PolishGuidePage() {
  const ld = docsLd({
    path: "/docs/polish",
    headline: "UI Polish pass",
    description:
      "Ordered design polish pass for any frontend: checks, concrete fixes, and rule references for coding agents.",
    dateModified: CONTENT_UPDATED,
    trail: [
      ["UI Polish", "/"],
      ["Polish pass", "/docs/polish"],
    ],
  });

  return (
    <>
      <JsonLd nodes={ld} />
      <header className={site.intro}>
        <h1 className={site.title}>Polish pass</h1>
        <p className={site.text}>
          What your coding agent runs when it calls <code>polish</code> over MCP, published here in full for humans and
          agents without MCP.
        </p>
        <div className={site.actions}>
          <CopyPage />
        </div>
      </header>
      <article className={prose.prose}>
        <Markdown source={DEFAULT_POLISH_PASS} skipTitle />
      </article>
    </>
  );
}
