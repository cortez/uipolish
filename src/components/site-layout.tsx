import type { ReactNode } from "react";
import { categoryTitleOf, sortComponents } from "@/components/component-index";
import Link from "@/components/link";
import { SiteHead } from "@/components/site-head";
import { listComponents } from "@/lib/content";
import { AUTHOR, GITHUB_URL } from "@/lib/seo/site";
import styles from "./site-layout.module.css";

/**
 * The one layout every page shares: the top bar across the whole window,
 * then the page's content in one centered column, and a quiet footer.
 * With `aside` (the docs navigation), the aside sits against the window's
 * left edge under the bar, and the content centers in what's left.
 */
export async function SiteLayout({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  const components = sortComponents(await listComponents()).map((c) => ({
    name: c.name,
    title: c.title,
    category: categoryTitleOf(c),
  }));
  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#content">
        Skip to content
      </a>
      <div className={styles.head}>
        <SiteHead components={components} />
      </div>
      <div className={styles.frame} data-aside={aside ? "" : undefined}>
        {aside && <div className={styles.aside}>{aside}</div>}
        <main id="content" tabIndex={-1} className={styles.main}>
          {children}
          <footer className={styles.footer}>
            <p className={styles.byline}>
              Made by{" "}
              <a href={AUTHOR.url} target="_blank" rel="noopener">
                {AUTHOR.name}
              </a>
            </p>
            <nav className={styles.footerLinks} aria-label="Footer">
              <Link href="/docs/polish">Polish</Link>
              <a href="/llms.txt">llms.txt</a>
              <a href={GITHUB_URL} target="_blank" rel="noopener">
                GitHub
              </a>
            </nav>
          </footer>
        </main>
      </div>
    </div>
  );
}
