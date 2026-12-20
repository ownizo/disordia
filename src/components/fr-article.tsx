import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Shell } from "@/components/shell";
import { CompareBar, InlineCompare } from "@/components/compare-nudge";
import { WidgetSlot } from "@/components/widget-slot";
import { relatedFr, type FrPost } from "@/lib/posts-fr";
import { canonical, alternates, jsonLd, SITE_URL, ORGANIZATION } from "@/lib/seo";
import { pageTitle } from "@/lib/seo-titles";
import { frArticlePair } from "@/lib/fr-alternates";
import { AUTHOR, PERSON } from "@/lib/author";

export const articleFrHead = (post:FrPost|undefined) => post ? {
  meta:[{title:pageTitle(post.seoTitle)},{name:"description",content:post.seoDescription},{property:"og:type",content:"article"},{property:"og:locale",content:"fr_FR"}],
  links:[canonical(post.path),...alternates(frArticlePair(post.path)?.en,frArticlePair(post.path)?.es,post.path)],
  scripts:[jsonLd({"@context":"https://schema.org","@graph":[
    {"@type":"Article",headline:post.title,description:post.dek,datePublished:post.date,inLanguage:"fr",author:PERSON,publisher:ORGANIZATION,mainEntityOfPage:SITE_URL+post.path,url:SITE_URL+post.path,image:SITE_URL+"/og.jpg"},
    {"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Accueil",item:SITE_URL+"/fr"},{"@type":"ListItem",position:2,name:post.kind==="product"?"Profils":"Guides",item:SITE_URL+(post.kind==="product"?"/fr/assurance-voyage":"/fr/blog")},{"@type":"ListItem",position:3,name:post.title,item:SITE_URL+post.path}]},
    ...(post.faqs.length?[{"@type":"FAQPage",mainEntity:post.faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}]:[])
  ]})],
}: {meta:[{title:"Guide perdu en correspondance · Disordia"},{name:"robots",content:"noindex"}]};

export function FrMarkdown({text}:{text:string}) {
  return <div className="space-y-4 text-base leading-relaxed [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h3]:pt-4 [&_h3]:font-display [&_h3]:text-xl [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-2 [&_a]:font-semibold [&_a]:underline [&_a]:decoration-coral [&_a]:underline-offset-2 [&_blockquote]:border-l-4 [&_blockquote]:border-coral [&_blockquote]:pl-4 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border [&_td]:border-line [&_td]:p-3 [&_th]:border [&_th]:border-line [&_th]:bg-yolk/30 [&_th]:p-3 [&_th]:text-left">
    <Markdown remarkPlugins={[remarkGfm]} components={{table:({children})=><div className="overflow-x-auto rounded-card"><table>{children}</table></div>,a:({href,children})=><a href={href} {...(href?.startsWith("https://")?{rel:"noopener noreferrer",target:"_blank"}:{})}>{children}</a>}}>{text}</Markdown>
  </div>;
}

export function FrArticle({post}:{post:FrPost}) {
  const formatDate=(d:string)=>new Intl.DateTimeFormat("fr-FR",{dateStyle:"long",timeZone:"UTC"}).format(new Date(d));
  return <Shell lang="fr" articleQuoteAnchor="prix" alternatives={frArticlePair(post.path)??{en:"/blog",es:"/es/blog"}}>
    <article className="mx-auto max-w-3xl px-4 pb-12 pt-12">
      <a href={post.kind==="product"?"/fr/assurance-voyage":"/fr/blog"} className="text-sm font-semibold text-coral">← Tout le bazar</a>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">{post.region} · {post.category} · {post.minutes} min</p>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl">{post.title}</h1>
      <p className="mt-4 text-xl text-muted">{post.dek}</p>
      <p className="mt-4 text-sm text-muted">Rédaction Disordia · Publié le <time dateTime={post.date}>{formatDate(post.date)}</time> · <a href="/fr/auteurs/hugo-goncalves" className="underline">{AUTHOR.name}</a> (responsable éditorial)</p>
      {post.answer&&<div className="mt-6 rounded-card border border-line bg-card p-5"><h2 className="font-display text-xl">L'essentiel, sans la sieste</h2><p className="mt-2">{post.answer}</p></div>}
      <div className="mt-6"><InlineCompare anchor="prix" lang="fr" position="top"/></div>
      {post.picks&&<section className="mt-8 rounded-card border border-line bg-card p-5">
        <h2 className="font-display text-2xl">Des exemples de contrats, pas une promesse</h2>
        <p className="mt-2 text-sm text-muted">Données de comparaison historiques de décembre 2026. Vérifiez les offres réellement disponibles selon vos dates, votre âge et votre résidence.</p>
        {post.picks.groups.map(g=><div key={g.market} className="mt-5">
          <h3 className="font-display text-xl">{g.market==="eea"?"Résidence UE/EEE ou Suisse":g.market==="intl"?"Autres pays de résidence":g.market}</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">{g.items.map(i=><div key={i.name} className="rounded-card border border-line bg-paper p-4"><p className="font-semibold">{i.name} · {i.insurer}</p>{i.badge&&<p className="mt-1 text-sm font-semibold text-coral">{i.badge}</p>}<ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{i.points.map(x=><li key={x}>{x}</li>)}</ul></div>)}</div>
          {g.note&&<p className="mt-3 text-sm text-muted">{g.note}</p>}
        </div>)}
        <p className="mt-4 text-xs text-muted">{post.picks.disclaimer}</p>
      </section>}
      <div className="mt-8"><FrMarkdown text={post.body}/></div>
      <InlineCompare anchor="prix" lang="fr" position="body"/>
      {post.faqs.length>0&&<section className="mt-10"><h2 className="font-display text-2xl">Les questions qui fâchent (et leurs réponses)</h2><div className="mt-4 divide-y divide-line rounded-card border border-line bg-card">{post.faqs.map(f=><details key={f.q} className="p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-3 text-sm leading-relaxed">{f.a}</p></details>)}</div></section>}
      {post.sources.length>0&&<section className="mt-8 text-sm"><h2 className="font-display text-2xl">Les sources, elles, ne font pas de blagues</h2><ul className="mt-3 list-disc space-y-2 pl-5">{post.sources.map(x=><li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer" className="underline">{x.title}</a></li>)}</ul></section>}
      {post.sourceUpdated&&<p className="mt-5 text-xs text-muted">Informations d'origine recensées au {formatDate(post.sourceUpdated)}. Les données tarifaires reprises sont historiques, non des devis actuels. Vérifiez auprès des autorités et des prestataires les règles en vigueur.</p>}
      <p className="mt-4 text-xs text-muted">Ce guide est informatif et satirique, pas un conseil médical, juridique ni une recommandation de contrat. La police et son IPID font foi.</p>
      <InlineCompare anchor="prix" lang="fr" position="final"/>
    </article>
    <section id="prix" className="mx-auto max-w-5xl scroll-mt-24 px-4">
      <div className="rounded-card bg-ink p-5 text-paper md:p-8"><p className="text-xs font-semibold uppercase tracking-wide text-yolk">On rit. Puis on lit les exclusions.</p><h2 className="mt-2 font-display text-3xl">{post.cta??"Chiffrez ce voyage avant qu'il ne vous chiffre."}</h2><p className="mt-3 text-sm text-paper/80">Indiquez résidence, destination, dates et âges exacts. L'éligibilité et les garanties dépendent des offres HelloSafe. Les contrats sont commercialisés par HelloSafe SAS, courtier ORIAS 21008038.</p><div className="mt-5 text-ink"><WidgetSlot key={post.slug} lang="fr" intent={post.intent} campaign={"fr-"+post.slug}/></div></div>
    </section>
    <section className="mx-auto max-w-3xl px-4 pb-28 pt-12"><h2 className="font-display text-2xl">Encore un peu de lecture anti-chaos</h2><ul className="mt-4 space-y-3">{relatedFr(post).map(p=><li key={p.path}><a href={p.path} className="font-semibold hover:text-coral">{p.title}</a></li>)}</ul></section>
    <CompareBar anchor="prix" lang="fr"/>
  </Shell>;
}
export function FrMissing(){return <Shell lang="fr"><section className="mx-auto max-w-xl px-4 py-20"><h1 className="font-display text-4xl">Cette page a raté sa correspondance.</h1><a href="/fr/blog" className="mt-5 inline-block rounded-pill bg-coral px-5 py-3 font-semibold">Retour aux guides</a></section></Shell>}
