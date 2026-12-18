"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/ui/button/button";
import { Icon } from "@/ui/icons/icons";
import { copyText } from "@/ui/text/copy-text";
import text from "@/ui/text/text.module.css";
import { TextMorph } from "@/ui/text-morph/text-morph";
import { AGENT_PROMPT } from "@/lib/setup";
import { SPARK_DURATION, sparkleLogo } from "@/lib/sparkle";
import styles from "./connect-command.module.css";

export function ConnectCommand() {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    const ok = await copyText(AGENT_PROMPT);
    if (ok) sparkleLogo(document.querySelector("[data-site-logo]"));
    setState(ok ? "copied" : "blocked");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), SPARK_DURATION);
  }, []);

  return (
    <>
      <Button variant="primary" onClick={copy} className={styles.button}>
        <Icon name={state === "copied" ? "check" : "copy"} className={styles.icon} data-copied={state === "copied" || undefined} />
        <TextMorph>
          {state === "copied" ? "Copied" : state === "blocked" ? "Couldn’t copy" : "Copy for agent"}
        </TextMorph>
      </Button>
      <span role="status" className={text.srOnly}>
        {state === "copied" ? "Copied agent prompt" : state === "blocked" ? "Couldn’t copy. Read /skill.md." : ""}
      </span>
    </>
  );
}
