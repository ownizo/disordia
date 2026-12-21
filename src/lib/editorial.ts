import data from "./content/editorial-clusters.json";
import type { Lang } from "./i18n";
import type { Intent } from "./intents";
import { alternates, canonical, jsonLd, SITE_URL, ORGANIZATION } from "./seo";
import { PERSON } from "./author";

export type Cluster = "age" | "medical" | "long" | "trip" | "entry";
export type EditorialVariant = {
  path: string; title: string; lead: string; checks: string[]; example: string; cta: string;
  // Only enter an ISO date here once Hugo has actually approved this specific language version.
  reviewedAt: string | null;
};
type Source = {title:string;url:string};
type Row = {id:string;cluster:Cluster;sources:string[];variants:Partial<Record<Lang,EditorialVariant>>};
export type EditorialEntry = EditorialVariant & {id:string;cluster:Cluster;lang:Lang;sources:Source[];alternatives:Partial<Record<Lang,string>>;intent:Intent};
export const EDITORIAL_DATE = "2026-12-21";
export const clusterIds:Cluster[] = ["age","medical","long","trip","entry"];
const intentById:Record<string,Intent> = {"annual":"annual","annual-general":"annual","visa":"schengenArea","nomad":"digitalNomad","cancellation":"cancellation","cancel-general":"cancellation","student":"studyInternship","cruise75":"cruise","group":"groupTravel"};
const catalogue = data.rows as Row[];
const sources = data.sources as Record<string,Source>;
export const entries:EditorialEntry[] = catalogue.flatMap(row => (Object.entries(row.variants) as [Lang,EditorialVariant][]).map(([lang,v])=>({
  ...v,id:row.id,cluster:row.cluster,lang,sources:row.sources.map(k=>sources[k]),
  alternatives:Object.fromEntries(Object.entries(row.variants).filter(([l])=>row.id!=="baggage"|| (lang==="es"?l==="es":l!=="es")).map(([l,p])=>[l,p.path])),
  intent:intentById[row.id]??"forTourism",
})));
export const entryFor = (path:string)=>entries.find(p=>p.path===path);
export const entriesFor=(lang:Lang,cluster?:Cluster)=>entries.filter(p=>p.lang===lang&&(!cluster||p.cluster===cluster));
export const guideHub = {en:"/blog",es:"/es/blog",fr:"/fr/blog"} as const;
export const seniorHub = {en:"/senior-travel",es:"/es/viajar-sin-edad",fr:"/fr/voyages"} as const;
export const comparePath = {en:"/compare",es:"/es#comparar",fr:"/fr/comparer"} as const;
export const clusters = {
  age:{en:"Senior travel & age limits",es:"Viajeros sénior y límites de edad",fr:"Voyages seniors et limites d'âge"},
  medical:{en:"Medical cover & evacuation",es:"Asistencia médica y evacuación",fr:"Frais médicaux et évacuation"},
  long:{en:"Backpacking, long stays & adventure",es:"Mochileros, larga estancia y aventura",fr:"Backpackers, longs séjours et aventure"},
  trip:{en:"Cancellation, bags & existing cover",es:"Cancelación, equipaje y cobertura existente",fr:"Annulation, bagages et garanties existantes"},
  entry:{en:"Schengen visa insurance",es:"Seguro para visado Schengen",fr:"Assurance visa Schengen"},
};
export const archiveCopy={en:"This guide is archived · Disordia",es:"Guía archivada · Disordia",fr:"Guide archivé · Disordia"};
export function editorialHead(path:string,lang:Lang){
  const entry=entryFor(path);
  if(!entry) return {meta:[{title:archiveCopy[lang]},{name:"robots",content:"noindex, follow"}],links:[canonical(path)]};
  return {
    meta:[{title:entry.title+" · Disordia"},{name:"description",content:entry.lead},{property:"og:type",content:"article"},...(entry.cluster==="age"?[{name:"robots",content:"noindex, follow"}]:[])],
    links:[canonical(path),...alternates(entry.alternatives.en,entry.alternatives.es,entry.alternatives.fr)],
    scripts:[jsonLd({"@context":"https://schema.org","@type":"WebPage",name:entry.title,description:entry.lead,url:SITE_URL+path,inLanguage:lang,dateModified:EDITORIAL_DATE,publisher:ORGANIZATION,citation:entry.sources.map(s=>s.url),...(entry.reviewedAt?{reviewedBy:PERSON,lastReviewed:entry.reviewedAt}:{})})],
  };
}
export function hubHead(path:string,lang:Lang,title:string,description:string,items:EditorialEntry[],pair?:Partial<Record<Lang,string>>){
  return {meta:[{title:title+" · Disordia"},{name:"description",content:description}],links:[canonical(path),...alternates(pair?.en,pair?.es,pair?.fr)],scripts:[jsonLd({"@context":"https://schema.org","@type":"CollectionPage",name:title,description,url:SITE_URL+path,inLanguage:lang,mainEntity:{"@type":"ItemList",numberOfItems:items.length,itemListElement:items.map((p,i)=>({"@type":"ListItem",position:i+1,name:p.title,url:SITE_URL+p.path}))}})]};
}
