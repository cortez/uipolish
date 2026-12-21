"use client";

import { useCallback } from "react";
import { AGENT_PROMPT } from "@/lib/setup";
import { copyText } from "@/ui/text/copy-text";
import { CopyButton } from "./copy-button";

export function ConnectCommand() {
  const performCopy = useCallback(() => copyText(AGENT_PROMPT), []);

  return (
    <CopyButton
      idleLabel="Copy for agent [C]"
      copiedLabel="Copied for agent [✓]"
      blockedLabel="Read /skill.md [!]"
      copiedStatus="Copied agent prompt"
      blockedStatus="Couldn’t copy. Read /skill.md."
      performCopy={performCopy}
    />
  );
}
