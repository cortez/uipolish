"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/ui/button/button";
import { TextMorph } from "@/ui/text-morph/text-morph";
import text from "@/ui/text/text.module.css";

const RESET_DELAY = 1800;

export type CopyButtonProps = {
  idleLabel: string;
  copiedLabel: string;
  blockedLabel: string;
  copiedStatus: string;
  blockedStatus: string;
  performCopy: () => Promise<boolean>;
  onWarm?: () => void;
  variant?: ButtonProps["variant"];
  className?: string;
  contentClassName?: string;
  sublabel?: string;
  sublabelClassName?: string;
};

export function CopyButton({
  idleLabel,
  copiedLabel,
  blockedLabel,
  copiedStatus,
  blockedStatus,
  performCopy,
  onWarm,
  variant,
  className,
  contentClassName,
  sublabel,
  sublabelClassName,
}: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const trigger = useCallback(async () => {
    const ok = await performCopy();
    setState(ok ? "copied" : "blocked");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), RESET_DELAY);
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

  const accessibleLabel = sublabel ? `${label} (${sublabel})` : label;

  return (
    <>
      <Button
        variant={variant}
        className={className}
        onClick={trigger}
        onPointerEnter={onWarm}
        onFocus={onWarm}
        aria-label={accessibleLabel}
        aria-keyshortcuts="c"
      >
        {contentClassName || sublabel ? (
          <span className={contentClassName}>
            <TextMorph>{label}</TextMorph>
            {sublabel ? <span className={sublabelClassName}>{sublabel}</span> : null}
          </span>
        ) : (
          <TextMorph>{label}</TextMorph>
        )}
      </Button>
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
