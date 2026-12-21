"use client";

import { useRef } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { sparkleLogo } from "@/lib/sparkle";
import site from "../app/site.module.css";

export function BrandMark() {
  const ref = useRef<HTMLAnchorElement>(null);

  return (
    <Link
      ref={ref}
      href="/"
      data-site-logo=""
      className={site.brandLink}
      aria-label="UI Polish"
      onPointerEnter={() => sparkleLogo(ref.current)}
    >
      <Logo height={20} className={site.logo} />
    </Link>
  );
}
