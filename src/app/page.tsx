import type { Metadata } from "next";
import { Catalog, type CatalogItem } from "@/components/catalog";
import { groupComponents } from "@/components/component-index";
import { ConnectCommand } from "@/components/connect-command";
import { SiteLayout } from "@/components/site-layout";
import { listComponents, type ComponentMeta } from "@/lib/content";
import { JsonLd, homeLd } from "@/lib/seo/json-ld";
import { SITE_DESCRIPTION, SITE_TITLE, pageMetadata } from "@/lib/seo/site";
import site from "./site.module.css";
import styles from "./home.module.css";

export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default async function Home() {
  const groups = groupComponents(await listComponents());
  const toItem = (c: ComponentMeta): CatalogItem => ({ name: c.name, title: c.title });

  return (
    <SiteLayout>
      <JsonLd nodes={homeLd()} />
      <header id="connect" className={styles.hero}>
        <h1 className={styles.title}>Polish any frontend from your coding agent.</h1>
        <div className={styles.mcp}>
          <ConnectCommand />
        </div>
      </header>

      <section id="components" className={`${site.section} ${site.wide}`} aria-labelledby="components-title">
        <div className={styles.catalogHead}>
          <h2 id="components-title" className={site.heading}>
            Components
          </h2>
          <a href="/rules.md" className={styles.rulesLink}>
            Rules
          </a>
        </div>
        <div className={styles.groups}>
          {groups.map((group, index) => (
            <div key={group.id} id={`components-${group.id}`} className={styles.group}>
              <h3 className={styles.groupTitle}>{group.title}</h3>
              <Catalog items={group.items.map(toItem)} eager={index === 0 ? 6 : 0} />
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
