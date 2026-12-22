"use client";

import { useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { copyText } from "@/ui/text/copy-text";
import { CopyButton } from "./copy-button";

/** Copies the current doc page as Markdown from /md<path>, sharing the exact
 *  same CopyButton, TextMorph, and [C] keyboard shortcut as the homepage. */
export function CopyPage() {
  const path = usePathname();
  const ready = useRef<{ path: string; text: string } | null>(null);
  const warming = useRef<string | null>(null);

  const warm = useCallback(() => {
    if (ready.current?.path === path || warming.current === path) return;
    warming.current = path;
    fetch(`/md${path}`)
      .then((res) => (res.ok ? res.text() : null))
      .then((md) => {
        if (md !== null) ready.current = { path, text: md };
      })
      .catch(() => {})
      .finally(() => {
        if (warming.current === path) warming.current = null;
      });
  }, [path]);

  const performCopy = useCallback(async () => {
    const cached = ready.current?.path === path ? ready.current.text : null;
    if (cached !== null) return copyText(cached);

    const fetchMd = () =>
      fetch(`/md${path}`).then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.text();
      });

    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        const blob = fetchMd().then((md) => new Blob([md], { type: "text/plain" }));
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
        return true;
      }
      return copyText(await fetchMd());
    } catch {
      return copyText(await fetchMd().catch(() => ""));
    }
  }, [path]);

  return (
    <CopyButton
      idleLabel="Copy page [C]"
      copiedLabel="Copied page [✓]"
      blockedLabel={`Read /md${path} [!]`}
      copiedStatus="Page copied as Markdown"
      blockedStatus={`Couldn’t copy. The page is at /md${path}.`}
      performCopy={performCopy}
      onWarm={warm}
    />
  );
}
