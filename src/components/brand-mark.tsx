"use client";

import { useRef } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { sparkleLogo } from "@/lib/sparkle";
import home from "../app/home.module.css";
import prose from "../app/docs/polish/prose.module.css";

export function BrandMark() {
  const ref = useRef<HTMLAnchorElement>(null);

  return (
    <Link
      ref={ref}
      href="/"
      data-site-logo=""
      className={prose.homeLink}
      aria-label="UI Polish"
      onPointerEnter={() => sparkleLogo(ref.current)}
    >
      <Logo height={20} className={home.logo} />
    </Link>
  );
}
