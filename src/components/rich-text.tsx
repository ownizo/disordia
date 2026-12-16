import { Fragment, type ReactNode } from "react";

// Guides are plain strings; "[label](/path)" inside a paragraph becomes an internal link.
// Only site-relative paths are linked, so a guide can never point visitors somewhere unexpected.
const LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      <a key={at} href={m[2]} className="font-semibold text-ink underline decoration-coral decoration-2 underline-offset-2 hover:text-coral">
        {m[1]}
      </a>,
    );
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <Fragment>{out}</Fragment>;
}

/** The same text without link markup, for meta descriptions and JSON-LD. */
export const plainText = (text: string) => text.replace(LINK, "$1");
