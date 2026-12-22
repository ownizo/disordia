import { Fragment, type ReactNode } from "react";

// Guides are plain strings; "[label](/path)" becomes an internal link and "**text**" bold.
// Only site-relative paths are linked, so a guide can never point visitors somewhere unexpected.
const MARK = /\[([^\]]+)\]\((\/[^)\s]*)\)|\*\*([^*]+)\*\*/g;

export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(MARK)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      m[3] ? <strong key={at} className="font-semibold">{m[3]}</strong> : (
        <a key={at} href={m[2]} className="font-semibold text-ink underline decoration-coral decoration-2 underline-offset-2 hover:text-coral">
          {m[1]}
        </a>
      ),
    );
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <Fragment>{out}</Fragment>;
}

/** The same text without markup, for meta descriptions and JSON-LD. */
export const plainText = (text: string) => text.replace(MARK, (_, label, __, bold) => label ?? bold);
