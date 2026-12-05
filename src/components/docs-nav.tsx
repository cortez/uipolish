"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/link";
import styles from "./docs-nav.module.css";

export type DocsNavGroup = {
  id: string;
  title: string;
  items: { name: string; title: string }[];
};

/** The docs sidebar: the polish guide at the top, then components grouped by category. */
export function DocsNav({ groups }: { groups: DocsNavGroup[] }) {
  const path = usePathname();
  const list = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = list.current;
    const current = nav?.querySelector<HTMLElement>("[aria-current='page']");
    if (!nav || !current) return;
    const top = current.offsetTop - nav.offsetTop;
    // Only when it's out of sight, and without moving the page itself.
    if (top < nav.scrollTop || top + current.offsetHeight > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = top - nav.clientHeight / 3;
    }
  }, [path]);

  return (
    <nav ref={list} className={styles.nav} aria-label="Documentation">
      <p className={styles.label}>Guide</p>
      <ul className={styles.list}>
        <li>
          <Link href="/docs/polish" className={styles.link} aria-current={path === "/docs/polish" ? "page" : undefined}>
            Polish pass
          </Link>
        </li>
      </ul>
      {groups.map((group) => (
        <div key={group.id} className={styles.section}>
          <p className={styles.label}>{group.title}</p>
          <ul className={styles.list}>
            {group.items.map((c) => {
              const href = `/docs/${c.name}`;
              return (
                <li key={c.name}>
                  <Link href={href} className={styles.link} aria-current={path === href ? "page" : undefined}>
                    {c.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
