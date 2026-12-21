import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Shell } from "@/components/shell";
import { EditorialGuide } from "@/components/editorial-guide";
import { editorialHead } from "@/lib/editorial";
import type { FrPost } from "@/lib/posts-fr";
export const articleFrHead=(post:FrPost|undefined)=>post?editorialHead(post.path,"fr"):{meta:[{name:"robots",content:"noindex"}]};
export function FrMarkdown({text}:{text:string}) {
  return <div className="space-y-4 text-base leading-relaxed [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h3]:pt-4 [&_h3]:font-display [&_h3]:text-xl [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-2 [&_a]:font-semibold [&_a]:underline [&_a]:decoration-coral [&_a]:underline-offset-2 [&_blockquote]:border-l-4 [&_blockquote]:border-coral [&_blockquote]:pl-4 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border [&_td]:border-line [&_td]:p-3 [&_th]:border [&_th]:border-line [&_th]:bg-yolk/30 [&_th]:p-3 [&_th]:text-left">
    <Markdown remarkPlugins={[remarkGfm]} components={{table:({children})=><div className="overflow-x-auto rounded-card"><table>{children}</table></div>,a:({href,children})=><a href={href} {...(href?.startsWith("https://")?{rel:"noopener noreferrer",target:"_blank"}:{})}>{children}</a>}}>{text}</Markdown>
  </div>;
}


export function FrArticle({post}:{post:FrPost}){return <EditorialGuide path={post.path} lang="fr"/>}
export function FrMissing(){return <Shell lang="fr"><section className="mx-auto max-w-xl px-4 py-20"><h1 className="font-display text-4xl">Cette page a raté sa correspondance.</h1><a href="/fr/blog" className="mt-5 inline-block rounded-pill bg-coral px-5 py-3 font-semibold">Retour aux guides</a></section></Shell>}

