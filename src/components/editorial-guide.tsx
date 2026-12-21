import { Shell } from "@/components/shell";
import { CompareBar, InlineCompare } from "@/components/compare-nudge";
import { WidgetSlot } from "@/components/widget-slot";
import { AUTHOR, AUTHOR_PATH } from "@/lib/author";
import { clusters, comparePath, entriesFor, entryFor, guideHub, EDITORIAL_DATE } from "@/lib/editorial";
import type { Lang } from "@/lib/i18n";

const copy={
 en:{back:"Compare by travel type",reviewer:"Editorial reviewer",pending:"Human review pending",reviewed:"Reviewed by",sources:"Sources for the coverage checks",checked:"Sources consulted",checks:"Before you buy: 3 things to check",example:"Worked example",illustrative:"Illustrative scenario, not a real claim, quote or guarantee.",compare:"Compare live offers for your trip",inputs:"Enter your actual residence, destinations, travel dates and ages. Compare available offers, then purchase through HelloSafe if a policy suits you.",free:"Free comparison · No obligation",disclosure:"Disordia is a marketing platform, not an insurance intermediary. HelloSafe sells the policies. Eligibility, price, limits and exclusions depend on the contract. We may earn a commission.",related:"Compare the next decision",archive:"This guide has been archived",archiveText:"We are moving from general travel reading to focused insurance comparisons. Start with the guide that fits your trip or compare live offers.",all:"Explore the insurance guide clusters",experiences:"Already sorted the insurance? Find tours and tickets with Viator.",go:"Compare prices & buy online"},
 es:{back:"Comparar por tipo de viaje",reviewer:"Responsable de revisión editorial",pending:"Revisión humana pendiente",reviewed:"Revisado por",sources:"Fuentes de las comprobaciones",checked:"Fuentes consultadas",checks:"Antes de contratar: 3 comprobaciones",example:"Ejemplo práctico",illustrative:"Escenario ilustrativo, no un siniestro real, cotización ni garantía.",compare:"Compara ofertas reales para tu viaje",inputs:"Introduce residencia, destinos, fechas y edades reales. Compara las ofertas disponibles y contrata a través de HelloSafe si una póliza te conviene.",free:"Comparación gratuita · Sin compromiso",disclosure:"Disordia es una plataforma de marketing, no un intermediario de seguros. HelloSafe comercializa las pólizas. La admisión, los precios, límites y exclusiones dependen del contrato. Podemos recibir una comisión.",related:"Compara la siguiente decisión",archive:"Esta guía está archivada",archiveText:"Estamos sustituyendo la lectura general de viajes por comparaciones de seguros específicas. Elige la guía que corresponda a tu viaje o compara ofertas reales.",all:"Explorar las guías por tema",experiences:"¿El seguro ya está resuelto? Encuentra tours y entradas con Viator.",go:"Ver precios y contratar"},
 fr:{back:"Comparer par type de voyage",reviewer:"Responsable de la révision éditoriale",pending:"Révision humaine en attente",reviewed:"Relu et vérifié par",sources:"Sources des points à vérifier",checked:"Sources consultées",checks:"Avant de souscrire : 3 points à vérifier",example:"Exemple concret",illustrative:"Scénario illustratif, ni sinistre réel, ni devis, ni garantie.",compare:"Comparez les offres pour votre voyage",inputs:"Indiquez résidence, destinations, dates et âges réels. Comparez les offres disponibles et souscrivez via HelloSafe si un contrat vous convient.",free:"Comparaison gratuite · Sans engagement",disclosure:"Disordia est une plateforme marketing, pas un intermédiaire d'assurance. HelloSafe commercialise les contrats. Admissibilité, prix, plafonds et exclusions dépendent du contrat. Nous pouvons percevoir une commission.",related:"Votre prochaine décision",archive:"Ce guide est archivé",archiveText:"Nous remplaçons les lectures généralistes par des comparatifs ciblés. Choisissez le guide correspondant à votre voyage ou comparez les offres disponibles.",all:"Explorer les guides par thème",experiences:"Assurance réglée ? Trouvez visites et billets sur Viator.",go:"Voir les prix et souscrire"}
};
const authorPath=(lang:Lang)=>lang==="fr"?"/fr/auteurs/hugo-goncalves":AUTHOR_PATH;
export function EditorialGuide({path,lang}:{path:string;lang:Lang}){
  const c=copy[lang], post=entryFor(path);
  if(!post) return <Shell lang={lang} primaryAction={{href:comparePath[lang],label:c.go}}><main className="mx-auto max-w-3xl px-4 py-16"><h1 className="font-display text-4xl">{c.archive}</h1><p className="mt-4 text-muted">{c.archiveText}</p><div className="mt-6 flex flex-wrap items-center gap-4"><a href={comparePath[lang]} className="article-sales-button">{c.go}</a><a href={guideHub[lang]} className="font-semibold underline">{c.all}</a></div></main></Shell>;
  const anchor="quote";
  const related=entriesFor(lang,post.cluster).filter(p=>p.path!==post.path).slice(0,4);
  return <Shell lang={lang} alternatives={post.alternatives} articleQuoteAnchor={anchor}>
    <article className="mx-auto max-w-5xl px-4 pt-10">
      <a href={guideHub[lang]+"#"+post.cluster} className="text-sm font-semibold text-coral">{c.back} / {clusters[post.cluster][lang]}</a>
      <h1 className="mt-3 max-w-3xl font-display text-4xl sm:text-5xl">{post.title}</h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">{post.lead}</p>
      <div className="mt-5 flex items-center gap-3 text-sm text-muted">
        <img src="/images/hugo-goncalves-avatar.webp" alt={AUTHOR.name} width={44} height={44} className="h-11 w-11 rounded-full object-cover"/>
        <div><p>{post.reviewedAt?c.reviewed:c.reviewer}: <a href={authorPath(lang)} className="font-semibold text-ink underline">{AUTHOR.name}</a> {post.reviewedAt&&<time dateTime={post.reviewedAt}> · {post.reviewedAt}</time>}</p><p>{!post.reviewedAt&&<>{c.pending} · </>}{c.checked}: <time dateTime={EDITORIAL_DATE}>{EDITORIAL_DATE}</time></p></div>
      </div>
      <InlineCompare anchor={anchor} lang={lang} position="top"/>
      <section id={anchor} className="mt-6 scroll-mt-24 rounded-card bg-ink p-5 text-paper md:p-8">
        <h2 className="font-display text-3xl">{post.cta}</h2><p className="mt-2 max-w-3xl text-sm text-paper/90">{c.inputs}</p>
        <div className="mt-5 text-ink"><WidgetSlot key={post.path} lang={lang} intent={post.intent} campaign={(lang==="fr"?"fr-":lang==="es"?"es-blog-":"blog-")+post.path.split("/").at(-1)}/></div>
        <p className="mt-3 text-sm text-paper/85">{c.free}</p>
      </section>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="rounded-card border border-line bg-card p-5"><h2 className="font-display text-2xl">{c.checks}</h2><ol className="mt-4 space-y-3">{post.checks.map((check,i)=><li className="flex items-start gap-3" key={check}><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-yolk font-semibold text-yolk-ink">{i+1}</span><span>{check}</span></li>)}</ol><p className="mt-4 text-sm text-muted"><a href="#sources" className="underline">{c.sources} ↓</a></p></section>
        <section className="rounded-card border border-line bg-card p-5"><h2 className="font-display text-2xl">{c.example}</h2><p className="mt-3 leading-relaxed">{post.example}</p><p className="mt-4 text-sm text-muted">{c.illustrative}</p><a href="#quote" data-cta="editorial-example" className="article-sales-button mt-5 inline-flex">{post.cta}</a></section>
      </div>
      <section id="sources" className="mt-8 scroll-mt-24"><h2 className="font-display text-xl">{c.sources}</h2><ul className="mt-3 space-y-2 text-sm">{post.sources.map((s,i)=><li key={s.url}>[{i+1}] <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{s.title}</a></li>)}</ul><p className="mt-5 text-sm text-muted">{c.disclosure}</p></section>
      <InlineCompare anchor={anchor} lang={lang} position="final"/>
      {related.length>0&&<section className="mt-8 pb-12"><h2 className="font-display text-2xl">{c.related}</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{related.map(p=><a href={p.path} key={p.path} className="rounded-card border border-line bg-card p-4 font-semibold hover:border-coral">{p.title} →</a>)}</div></section>}
      <p className="pb-28 pt-4"><a className="font-semibold underline" href={lang==="fr"?"/fr/activites":"/experiences"}>{c.experiences}</a></p>
    </article>
    <CompareBar anchor={anchor} lang={lang}/>
  </Shell>;
}
