import { groupComponents } from "@/components/component-index";
import { DocsNav } from "@/components/docs-nav";
import { SiteLayout } from "@/components/site-layout";
import { listComponents } from "@/lib/content";

/** The docs: the shared layout, with components grouped by category against the
 *  window's left edge on a wide screen. */
export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const groups = groupComponents(await listComponents()).map((g) => ({
    id: g.id,
    title: g.title,
    items: g.items.map((c) => ({ name: c.name, title: c.title })),
  }));
  return <SiteLayout aside={<DocsNav groups={groups} />}>{children}</SiteLayout>;
}
