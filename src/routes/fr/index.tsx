import {createFileRoute} from "@tanstack/react-router";
import {Shell} from "@/components/shell";
import {WidgetSlot} from "@/components/widget-slot";
import {ExperiencesTeaser} from "@/components/experiences-teaser";
import {FromPrice} from "@/components/compare-nudge";
import {HomeSalesHero,HomeQuotePanel,homeSales} from "@/components/home-purchase";
import {ExperienceHighlights} from "@/components/experience-editorial";
import {alternates,canonical,jsonLd,ORGANIZATION,SITE_URL} from "@/lib/seo";
import {isIntent} from "@/lib/intents";
const faqs = [
  {
    "q": "Comment réserver une activité ?",
    "a": "Recherche une destination ou activité, compare prix et détails, sélectionne les dates et réserve sur Viator. Viator gère paiement, billets, changements et remboursements. Nous pouvons percevoir une commission."
  },
  {
    "q": "Puis-je réserver un transfert aéroport ?",
    "a": "Oui. Recherche l’aéroport ou la ville dans Transferts. Vérifie trajet, bagages, places, coût total et règles d’attente avant de réserver."
  },
  {
    "q": "Le prix affiché est-il définitif ?",
    "a": "Les prix sont des tarifs de départ qui peuvent varier selon dates, groupe ou options. Vérifie le total et les inclusions avant paiement."
  },
  {
    "q": "Puis-je modifier ou annuler une activité ?",
    "a": "Les conditions varient selon le produit. Lis la fiche et la confirmation de réservation ; contacte Viator pour la gestion de ta réservation."
  },
  {
    "q": "L’assurance est-elle incluse ?",
    "a": "Ne le présume pas. Tu peux comparer une assurance séparément via HelloSafe. Vérifie que les activités et dates précises sont couvertes."
  },
  {
    "q": "Disordia est-il un assureur ?",
    "a": "Non. Disordia est une plateforme marketing et information. HelloSafe SAS, courtier inscrit en France (ORIAS 21008038), commercialise les contrats. Le contrat est conclu avec l’assureur de l’offre. Nous pouvons percevoir une commission."
  }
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
