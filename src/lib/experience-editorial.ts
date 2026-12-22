import data from "./content/experience-guides.json";
import type {Lang} from "./i18n";
import {alternates,article,breadcrumbs,canonical,homeCrumb,jsonLd,SITE_URL,ORGANIZATION} from "./seo";
import {PERSON} from "./author";

export const REGION_IDS=["asia","europe","africa","north-america","south-america","oceania"] as const;
export const REGION_LABELS:Record<string,Record<Lang,string>>={asia:{en:"Asia",es:"Asia"},europe:{en:"Europe",es:"Europa"},africa:{en:"Africa",es:"África"},"north-america":{en:"North America",es:"América del Norte"},"south-america":{en:"South America",es:"América del Sur"},oceania:{en:"Oceania",es:"Oceanía"},planning:{en:"Plan smarter",es:"Planifica mejor"}};
export const experienceHubs={en:"/experiences",es:"/es/experiencias"} as const;
export const experienceGuideHubs={en:"/blog",es:"/es/blog"} as const;
const path=(lang:Lang,slug:string)=>experienceGuideHubs[lang]+"/"+slug;
export const experienceSearch=(lang:Lang,query:string)=>experienceHubs[lang]+"?q="+encodeURIComponent(query);
export type Guide={id:string;cluster:string;query:string;sources:{title:string;url:string}[];places?:{name:string;query:string}[];variants:Record<Lang,{slug:string;title:string;lead:string;sections:string[][];example:string;checklist:string[];cta:string}>};
const rows=data as Guide[];
export const experienceGuides=(lang:Lang)=>rows.map(r=>({...r.variants[lang],id:r.id,cluster:r.cluster,query:r.query,sources:r.sources,places:r.places??[],path:path(lang,r.variants[lang].slug),alternatives:{en:path("en",r.variants.en.slug),es:path("es",r.variants.es.slug)}}));
export const experienceGuide=(lang:Lang,slug:string)=>experienceGuides(lang).find(g=>g.slug===slug);
export const EXPERIENCE_DATE="2026-12-21";
export const HUB_COPY={en:{title:"Travel experiences by destination",description:"Practical guides to booking experiences, transfers and adventures. Explore Asia, Europe, Africa, North and South America and Oceania."},es:{title:"Experiencias de viaje por destino",description:"Guías prácticas para reservar experiencias, traslados y aventuras en Asia, Europa, África, América del Norte y del Sur y Oceanía."}};
export function experienceGuideHead(lang:Lang,slug:string){const g=experienceGuide(lang,slug);if(!g)return undefined;return {meta:[{title:g.title+" · Disordia"},{name:"description",content:g.lead},{property:"og:type",content:"article"}],links:[canonical(g.path),...alternates(g.alternatives.en,g.alternatives.es)],scripts:[jsonLd({"@context":"https://schema.org","@graph":[article({path:g.path,headline:g.title,description:g.lead,lang,published:EXPERIENCE_DATE,author:ORGANIZATION,editor:PERSON,citation:g.sources.map(s=>s.url),section:REGION_LABELS[g.cluster][lang]}),breadcrumbs([homeCrumb(lang),[lang==="es"?"Guías":"Guides",experienceGuideHubs[lang]],[g.title,g.path]])]})]};}
export function experienceHubHead(lang:Lang){const c=HUB_COPY[lang],p=experienceGuideHubs[lang];return {meta:[{title:c.title+" · Disordia"},{name:"description",content:c.description}],links:[canonical(p),...alternates(experienceGuideHubs.en,experienceGuideHubs.es)],scripts:[jsonLd({"@context":"https://schema.org","@graph":[{"@type":"CollectionPage",name:c.title,description:c.description,url:SITE_URL+p,inLanguage:lang,editor:PERSON,mainEntity:{"@type":"ItemList",itemListElement:experienceGuides(lang).map((g,i)=>({"@type":"ListItem",position:i+1,name:g.title,url:SITE_URL+g.path}))}},breadcrumbs([homeCrumb(lang),[lang==="es"?"Guías":"Guides",p]])]})]};}
