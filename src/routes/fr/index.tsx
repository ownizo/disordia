import {createFileRoute} from "@tanstack/react-router";
import {Shell} from "@/components/shell";
import {WidgetSlot} from "@/components/widget-slot";
import {ExperiencesTeaser} from "@/components/experiences-teaser";
import {FromPrice} from "@/components/compare-nudge";
import {HomePurchaseSteps,homeSales} from "@/components/home-purchase";
import {FrCards} from "@/components/fr-list";
import {postsFr,productsFr,byKeyFr} from "@/lib/posts-fr";
import {alternates,canonical,jsonLd,ORGANIZATION,SITE_URL} from "@/lib/seo";
import {isIntent} from "@/lib/intents";
const faqs=[
 {q:"Disordia vend-il des assurances ?",a:"Non. Nous sommes une plateforme de marketing et d’information. HelloSafe SAS, courtier inscrit à l'ORIAS sous le numéro 21008038, commercialise les contrats. Le contrat est conclu avec l'assureur indiqué dans l'offre. Nous fournissons le sarcasme."},
 {q:"Je voyage à 60, 70 ou 80 ans. Puis-je comparer ?",a:"Bien sûr. Saisissez votre âge exact au départ et votre véritable résidence. Les âges limites, garanties et prix dépendent des contrats disponibles. Le comparateur ne garantit pas une acceptation."},
 {q:"Les offres sont-elles plus chères ici ?",a:"Le prix est celui de HelloSafe. Nous pouvons percevoir une commission ; elle ne change pas le classement ni le prix par rapport à HelloSafe."},
 {q:"Qui appeler quand les vacances déraillent ?",a:"Le numéro d'assistance indiqué dans votre police et, si nécessaire, les services d'urgence locaux. Nous sommes excellents en sarcasme, pas en médecine."},
 {q:"Et les visites, billets et transferts ?",a:"La recherche d'activités s'appuie sur Viator, une entreprise Tripadvisor. Viator gère réservation, paiement, modifications et remboursements. Nous pouvons recevoir une commission."},
];
const title=homeSales("fr").title;
const description=homeSales("fr").desc;
export const Route=createFileRoute("/fr/")({validateSearch:(s:Record<string,unknown>):{intent?:import("@/lib/intents").Intent;purpose?:string}=>({intent:isIntent(s.intent)?s.intent:undefined,purpose: typeof s.purpose==="string"?s.purpose:undefined}),head:()=>({meta:[{title},{name:"description",content:description},{property:"og:locale",content:"fr_FR"}],links:[canonical("/fr"),...alternates("/","/es","/fr")],scripts:[jsonLd({"@context":"https://schema.org","@graph":[ORGANIZATION,{"@type":"WebPage",url:SITE_URL+"/fr",name:title,inLanguage:"fr"},{"@type":"FAQPage",inLanguage:"fr",mainEntity:faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}]})]}),component:HomeFr});
function HomeFr(){const h=homeSales("fr");const search=Route.useSearch();const purpose:Record<string,string>={annual:"annual",cancellation:"cancellation",cruise:"cruise",schengen:"schengenArea"};const intent=search.intent??purpose[search.purpose??""];const featured=["backpacker-60","backpacker-70","backpacker-80","over-80","pre-existing","annual-over-65"].map(byKeyFr).filter((p):p is NonNullable<typeof p>=>Boolean(p));return <Shell lang="fr" alternatives={{en:"/",es:"/es"}} homeQuoteAnchor="comparer">
  <section className="mx-auto max-w-6xl px-4 pb-5 pt-7 md:pt-12 md:pb-7">
    <p className="text-sm font-semibold text-coral">{h.eyebrow}</p>
    <h1 className="mt-3 max-w-4xl font-display text-4xl leading-tight text-ink md:text-6xl">{h.h1}</h1>
    <p className="mt-3 max-w-3xl text-base text-muted md:text-lg">{h.intro}</p>
    <a href="#comparer" className="mt-5 inline-flex rounded-pill bg-coral px-6 py-3.5 font-semibold text-coral-ink">{h.button}</a>
    <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">{h.trust.map(item=><li key={item}><span aria-hidden="true" className="text-coral">✓ </span>{item}</li>)}</ul>
  </section>
  <section id="comparer" className="mx-auto max-w-6xl scroll-mt-24 px-4"><h2 className="font-display text-2xl md:text-3xl">{h.form}</h2><p className="mb-4 mt-2 max-w-3xl text-sm text-muted">{h.instructions}</p><WidgetSlot lang="fr" intent={isIntent(intent)?intent:"forTourism"} campaign="fr-home"/><div className="mt-3"><FromPrice lang="fr"/></div></section>
  <HomePurchaseSteps lang="fr" anchor="comparer"/>
  <section className="mx-auto mt-16 max-w-6xl px-4"><h2 className="font-display text-3xl">Le sac à dos n'a pas de date de péremption</h2><p className="my-4 text-muted">Aventuriers seniors : l'âge peut changer les offres d'assurance, pas votre droit de rêver au prochain départ.</p><FrCards items={featured}/><div className="mt-5 flex flex-wrap items-center gap-4"><a href="#comparer" className="rounded-pill bg-coral px-5 py-3 font-semibold text-coral-ink">{h.senior}</a><a href="/fr/voyages" className="font-semibold underline">{h.guide}</a></div></section>
  <section className="mx-auto mt-16 max-w-6xl px-4"><h2 className="font-display text-3xl">Choisissez votre type de chaos</h2><div className="mt-5"><FrCards items={productsFr}/></div></section>
  <section className="mx-auto mt-16 max-w-6xl px-4"><div className="rounded-card bg-yolk/45 p-6"><h2 className="font-display text-3xl">Les outils anti-galère</h2><p className="mt-3">Calculez le budget, vérifiez l'âge, comparez deux cartes bancaires et préparez les formalités. On laisse les surprises au voyage.</p><a className="mt-4 inline-block rounded-pill bg-ink px-5 py-3 font-semibold text-paper" href="/fr/outils-voyage">Ouvrir la boîte à outils</a></div></section>
  <section className="mx-auto mt-16 max-w-6xl px-4"><h2 className="font-display text-3xl">Le guide qui lit les petites lignes</h2><p className="my-4 text-muted">{postsFr.length} articles et profils : destinations, santé, visas, cartes bancaires, annulation et sinistres.</p><FrCards items={postsFr.filter(p=>p.category==="Destinations").slice(0,6)}/><a href="/fr/blog" className="mt-5 inline-block font-semibold underline">Tous les articles →</a></section>
  <ExperiencesTeaser lang="fr"/>
  <section className="mx-auto mt-16 max-w-3xl px-4"><h2 className="font-display text-3xl">Les questions qui fâchent</h2><div className="mt-6 divide-y divide-line rounded-card border border-line bg-card">{faqs.map(f=><details key={f.q} className="p-5"><summary className="cursor-pointer font-display text-xl">{f.q}</summary><p className="mt-3 text-sm">{f.a}</p></details>)}</div></section>
  <section className="mx-auto mt-16 max-w-6xl px-4"><div className="rounded-card bg-coral p-8 text-coral-ink"><h2 className="font-display text-4xl">{h.close}</h2><a href="#comparer" className="mt-5 inline-block rounded-pill bg-ink px-5 py-3 font-semibold text-paper">{h.button}</a></div></section>
</Shell>}
