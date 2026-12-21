import {createFileRoute} from "@tanstack/react-router";
import {Shell} from "@/components/shell";
import {WidgetSlot} from "@/components/widget-slot";
import {ExperiencesTeaser} from "@/components/experiences-teaser";
import {FromPrice} from "@/components/compare-nudge";
import {HomeSalesHero,HomeQuotePanel,homeSales} from "@/components/home-purchase";
import {ExperienceHighlights} from "@/components/experience-editorial";
import {alternates,canonical,jsonLd,ORGANIZATION,SITE_URL} from "@/lib/seo";
import {isIntent} from "@/lib/intents";
const faqs=[
 {q:"Disordia vend-il des assurances ?",a:"Non. Nous sommes une plateforme de marketing et d’information. HelloSafe SAS, courtier inscrit à l'ORIAS sous le numéro 21008038, commercialise les contrats. Le contrat est conclu avec l'assureur indiqué dans l'offre. Nous fournissons le sarcasme."},
 {q:"Puis-je comparer une assurance pour mon voyage ?",a:"Bien sûr. Saisissez votre âge exact au départ et votre véritable résidence. Les âges limites, garanties et prix dépendent des contrats disponibles. Le comparateur ne garantit pas une acceptation."},
 {q:"Les offres sont-elles plus chères ici ?",a:"Le prix est celui de HelloSafe. Nous pouvons percevoir une commission ; elle ne change pas le classement ni le prix par rapport à HelloSafe."},
 {q:"Qui appeler quand les vacances déraillent ?",a:"Le numéro d'assistance indiqué dans votre police et, si nécessaire, les services d'urgence locaux. Nous sommes excellents en sarcasme, pas en médecine."},
 {q:"Et les visites, billets et transferts ?",a:"La recherche d'activités s'appuie sur Viator, une entreprise Tripadvisor. Viator gère réservation, paiement, modifications et remboursements. Nous pouvons recevoir une commission."},
];
const title=homeSales("fr").title;
const description=homeSales("fr").desc;
export const Route=createFileRoute("/fr/")({validateSearch:(s:Record<string,unknown>):{intent?:import("@/lib/intents").Intent;purpose?:string}=>({intent:isIntent(s.intent)?s.intent:undefined,purpose: typeof s.purpose==="string"?s.purpose:undefined}),head:()=>({meta:[{title},{name:"description",content:description},{property:"og:locale",content:"fr_FR"}],links:[canonical("/fr"),...alternates("/","/es","/fr")],scripts:[jsonLd({"@context":"https://schema.org","@graph":[ORGANIZATION,{"@type":"WebPage",url:SITE_URL+"/fr",name:title,inLanguage:"fr"},{"@type":"FAQPage",inLanguage:"fr",mainEntity:faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}]})]}),component:HomeFr});
function HomeFr(){const search=Route.useSearch();const purpose:Record<string,string>={annual:"annual",cancellation:"cancellation",cruise:"cruise",schengen:"schengenArea"};const intent=search.intent??purpose[search.purpose??""];return <Shell lang="fr" alternatives={{en:"/",es:"/es"}} primaryAction={{href:"/fr/activites",label:"Trouver des activités"}}>
  <HomeSalesHero lang="fr" anchor="comparer"/>
      <ExperiencesTeaser lang="fr"/>
      <ExperienceHighlights lang="fr"/>
      <HomeQuotePanel lang="fr" anchor="comparer">
        <WidgetSlot lang="fr" intent={isIntent(intent)?intent:"forTourism"} campaign="fr-home"/>
        <div className="mt-3"><FromPrice lang="fr"/></div>
      </HomeQuotePanel>
  <section className="mx-auto mt-16 max-w-6xl px-4"><div className="rounded-card bg-yolk/45 p-6"><h2 className="font-display text-3xl">Les outils anti-galère</h2><p className="mt-3">Calculez le budget, vérifiez l'âge, comparez deux cartes bancaires et préparez les formalités. On laisse les surprises au voyage.</p><a className="mt-4 inline-block rounded-pill bg-ink px-5 py-3 font-semibold text-paper" href="/fr/outils-voyage">Ouvrir la boîte à outils</a></div></section>
  
  
  <section className="mx-auto mt-16 max-w-3xl px-4"><h2 className="font-display text-3xl">Les questions qui fâchent</h2><div className="mt-6 divide-y divide-line rounded-card border border-line bg-card">{faqs.map(f=><details key={f.q} className="p-5"><summary className="cursor-pointer font-display text-xl">{f.q}</summary><p className="mt-3 text-sm">{f.a}</p></details>)}</div></section>
</Shell>}
