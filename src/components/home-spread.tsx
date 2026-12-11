"use client";

import { useRef } from "react";
import Link from "next/link";
import { ConnectCommand } from "@/components/connect-command";
import { Logo } from "@/components/logo";
import { GITHUB_URL } from "@/lib/seo/site";
import { sparkleLogo } from "@/lib/sparkle";
import styles from "../app/home.module.css";

const ENDPOINTS: { name: string; href: string; internal?: boolean; external?: boolean }[] = [
  { name: "Docs", href: "/docs/polish", internal: true },
  { name: "skill.md", href: "/skill.md" },
  { name: "llms.txt", href: "/llms.txt" },
  { name: "openapi.json", href: "/openapi.json" },
  { name: "GitHub", href: GITHUB_URL, external: true },
];

export function HomeSpread() {
  const heroRef = useRef<HTMLElement>(null);

  return (
    <main id="content" tabIndex={-1} className={styles.col}>
      <header ref={heroRef} id="connect" className={styles.hero}>
        <Logo height={20} className={styles.logo} aria-label="UI Polish" />
        <h1 className={styles.title}>Polish any frontend from your coding agent without touching your brand.</h1>
      </header>

      <div className={styles.controls}>
        <ConnectCommand onCopy={() => sparkleLogo(heroRef.current)} />
      </div>

      <footer className={styles.footer}>
        <nav className={styles.endpoints} aria-label="Agent files">
          {ENDPOINTS.map((item) =>
            item.internal ? (
              <Link key={item.href} href={item.href} className={styles.endpoint}>
                {item.name}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                className={styles.endpoint}
                {...(item.external ? { target: "_blank", rel: "noopener" } : undefined)}
              >
                {item.name}
              </a>
            ),
          )}
        </nav>
      </footer>
    </main>
  );
}
