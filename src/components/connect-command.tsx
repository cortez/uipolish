"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/ui/button/button";
import { Icon } from "@/ui/icons/icons";
import { copyText } from "@/ui/text/copy-text";
import { TextMorph } from "@/ui/text-morph/text-morph";
import { MCP_URL } from "@/lib/setup";
import { SPARK_DURATION } from "@/lib/sparkle";
import styles from "./connect-command.module.css";

const PROMPT = `Connect ${MCP_URL} and run UI Polish on this project. Keep our design system and brand.`;

/** Single low-contrast Copy for agent button. */
export function ConnectCommand({ onCopy }: { onCopy?: () => void }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    if (await copyText(PROMPT)) {
      onCopy?.();
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), SPARK_DURATION);
    }
  }

  return (
    <>
      <Button variant="secondary" size="md" className={styles.button} onClick={copy}>
        <Icon name={copied ? "check" : "copy"} className={styles.icon} data-copied={copied} />
        <TextMorph>{copied ? "Copied" : "Copy for agent"}</TextMorph>
      </Button>
      <span role="status" className={styles.srOnly}>
        {copied ? "Copied agent prompt" : ""}
      </span>
    </>
  );
}
