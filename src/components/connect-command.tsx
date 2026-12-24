"use client";

import { useCallback } from "react";
import { AGENT_PROMPT } from "@/lib/setup";
import { copyText } from "@/ui/text/copy-text";
import site from "../app/site.module.css";
import { CopyButton } from "./copy-button";

export function ConnectCommand({ mcpCallsLabel }: { mcpCallsLabel?: string }) {
  const performCopy = useCallback(() => copyText(AGENT_PROMPT), []);

  return (
    <CopyButton
      variant="primary"
      className={site.circleButton}
      contentClassName={site.circleContent}
      sublabel={mcpCallsLabel}
      sublabelClassName={site.circleMeta}
      idleLabel="Copy for agent"
      copiedLabel="Copied for agent"
      blockedLabel="Read /skill.md"
      copiedStatus="Copied agent prompt"
      blockedStatus="Couldn’t copy. Read /skill.md."
      performCopy={performCopy}
    />
  );
}
