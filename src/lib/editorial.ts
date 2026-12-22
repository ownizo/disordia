import data from "./content/editorial-clusters.json";
import type { Lang } from "./i18n";
import type { Intent } from "./intents";
import { alternates, article, breadcrumbs, canonical, homeCrumb, jsonLd, ORGANIZATION } from "./seo";
import { PERSON } from "./author";

export type Cluster = "medical" | "long" | "trip" | "entry";
export type EditorialVariant = {
  path: string; title: string; lead: string; checks: string[]; example: string; cta: string;
  // Only enter an ISO date here once Hugo has actually approved this specific language version.
  reviewedAt: string | null;
};
type Source = {title:string;url:string};
type Row = {id:string;cluster:Cluster;sources:string[];variants:Partial<Record<Lang,EditorialVariant>>};
export type EditorialEntry = EditorialVariant & {id:string;cluster:Cluster;lang:Lang;sources:Source[];alternatives:Partial<Record<Lang,string>>;intent:Intent};
export const EDITORIAL_DATE = "2026-12-21";
export const clusterIds:Cluster[] = ["medical","long","trip","entry"];
const intentById:Record<string,Intent> = {"annual-general":"annual","visa":"schengenArea","nomad":"digitalNomad","cancellation":"cancellation","cancel-general":"cancellation","student":"studyInternship","group":"groupTravel"};
const catalogue = data.rows as Row[];
const sources = data.sources as Record<string,Source>;
export const entries:EditorialEntry[] = catalogue.flatMap(row => (Object.entries(row.variants) as [Lang,EditorialVariant][]).map(([lang,v])=>({
  ...v,id:row.id,cluster:row.cluster,lang,sources:row.sources.map(k=>sources[k]),
  alternatives:Object.fromEntries(Object.entries(row.variants).filter(([l])=>row.id!=="baggage"|| (lang==="es"?l==="es":l!=="es")).map(([l,p])=>[l,p.path])),
  intent:intentById[row.id]??"forTourism",
})));
export const entryFor = (path:string)=>entries.find(p=>p.path===path);
export const entriesFor=(lang:Lang,cluster?:Cluster)=>entries.filter(p=>p.lang===lang&&(!cluster||p.cluster===cluster));
export const guideHub = {en:"/blog",es:"/es/blog"} as const;
export const comparePath = {en:"/compare",es:"/es#comparar"} as const;
export const clusters = {
  medical:{en:"Medical cover & evacuation",es:"Asistencia médica y evacuación"},
  long:{en:"Backpacking, long stays & adventure",es:"Mochileros, larga estancia y aventura"},
  trip:{en:"Cancellation, bags & existing cover",es:"Cancelación, equipaje y cobertura existente"},
  entry:{en:"Schengen visa insurance",es:"Seguro para visado Schengen"},
};
export const archiveCopy={en:"This guide is archived · Disordia",es:"Guía archivada · Disordia"};
export function editorialHead(path:string,lang:Lang){
  const entry=entryFor(path);
  if(!entry) return {meta:[{title:archiveCopy[lang]},{name:"robots",content:"noindex, follow"}],links:[canonical(path)]};
  return {
    meta:[{title:entry.title+" · Disordia"},{name:"description",content:entry.lead},{property:"og:type",content:"article"}],
    links:[canonical(path),...alternates(entry.alternatives.en,entry.alternatives.es)],
    scripts:[jsonLd({"@context":"https://schema.org","@graph":[{...article({path,headline:entry.title,description:entry.lead,lang,published:EDITORIAL_DATE,modified:entry.reviewedAt??EDITORIAL_DATE,author:ORGANIZATION,editor:PERSON,citation:entry.sources.map(s=>s.url)}),...(entry.reviewedAt?{reviewedBy:PERSON,lastReviewed:entry.reviewedAt}:{})},breadcrumbs([homeCrumb(lang),[lang==="es"?"Guías":"Guides",guideHub[lang]],[entry.title,path]])]})],
  };
}
