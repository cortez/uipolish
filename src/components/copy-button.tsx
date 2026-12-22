"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import site from "@/app/site.module.css";
import { sparkleLogo, SPARK_DURATION } from "@/lib/sparkle";
import { TextMorph } from "@/ui/text-morph/text-morph";
import text from "@/ui/text/text.module.css";

export type CopyButtonProps = {
  idleLabel: string;
  copiedLabel: string;
  blockedLabel: string;
  copiedStatus: string;
  blockedStatus: string;
  performCopy: () => Promise<boolean>;
  onWarm?: () => void;
};

export function CopyButton({
  idleLabel,
  copiedLabel,
  blockedLabel,
  copiedStatus,
  blockedStatus,
  performCopy,
  onWarm,
}: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const trigger = useCallback(async () => {
    const ok = await performCopy();
    if (ok) sparkleLogo(document.querySelector("[data-site-logo]"));
    setState(ok ? "copied" : "blocked");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), SPARK_DURATION);
  }, [performCopy]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return;
      if (e.key !== "c" && e.key !== "C") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const sel = window.getSelection();
      if (sel && sel.toString().length > 0) return;
      e.preventDefault();
      void trigger();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [trigger]);

  const label =
    state === "copied"
      ? copiedLabel
      : state === "blocked"
        ? blockedLabel
        : idleLabel;

  return (
    <>
      <button
        type="button"
        className={site.textLink}
        onClick={trigger}
        onPointerEnter={onWarm}
        onFocus={onWarm}
        aria-keyshortcuts="c"
      >
        <TextMorph>{label}</TextMorph>
      </button>
      <span role="status" className={text.srOnly}>
        {state === "copied"
          ? copiedStatus
          : state === "blocked"
            ? blockedStatus
            : ""}
      </span>
    </>
  );
}
