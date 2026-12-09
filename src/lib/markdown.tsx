import type { ReactNode } from "react";

/** Render inline Markdown (`code`, **bold**, and [links](href)) inside one line of text. */
export function inline(text: string, key = 0): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let i = key;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("`")) out.push(<code key={i++}>{token.slice(1, -1)}</code>);
    else if (token.startsWith("**")) out.push(<strong key={i++}>{inline(token.slice(2, -2), i * 100)}</strong>);
    else {
      const [, label, href] = /\[([^\]]+)\]\(([^)]+)\)/.exec(token)!;
      out.push(
        <a key={i++} href={href}>
          {label}
        </a>,
      );
    }
    last = match.index + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
