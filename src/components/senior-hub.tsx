import { useState } from "react";
import { Shell } from "@/components/shell";
import { CompareBar } from "@/components/compare-nudge";
import { posts, type Post } from "@/lib/posts";
import { postsEs } from "@/lib/posts-es";
import { regionLabel, topicLabel } from "@/lib/i18n";
import { alternates, canonical, jsonLd, SITE_URL } from "@/lib/seo";
import { seniorPaths } from "@/lib/senior-locales";
const copy={
 en:{title:"Travel after 50: retire the alarm clock, not the passport", description:"Senior travel insurance, backpacking at 60, 70 and 80+, cruises, winter sun, accessible itineraries and the contractual small print, with the jokes left in.",all:"All",insurance:"Insurance and paperwork",planning:"Where to go",search:"Search the chaos",placeholder:"Japan, 80, cruise…",empty:"Nothing here. Widen the adventure.",guides:"guides for your next departure",read:"Read the small print →",cta:"Compare for your actual age",button:"Compare travel insurance", compare:"/compare"},
 es:{title:"Viajar después de los 50: jubila el despertador, no el pasaporte",description:"Seguros de viaje para mayores, mochileros de 60, 70 y 80+, cruceros, invierno al sol, itinerarios accesibles y la letra pequeña con los chistes incluidos.",all:"Todo",insurance:"Seguros y papeleo",planning:"Dónde viajar",search:"Busca en el caos",placeholder:"Japón, 80, crucero…",empty:"Aquí no hay nada. Amplía la aventura.",guides:"guías para tu próxima salida",read:"Leer la letra pequeña →",cta:"Compara con tu edad real",button:"Comparar seguros de viaje",compare:"/es"}
};
const getItems=(lang:"en"|"es")=>(lang==="es"?postsEs:posts).filter(p=>p.senior);
const pathFor=(lang:"en"|"es",p:Post)=>(lang==="es"?"/es/blog/":"/blog/")+p.slug;
export function seniorHubHead(lang:"en"|"es"){
 const c=copy[lang]; const list=getItems(lang);const path=seniorPaths[lang];
 return {meta:[{title:c.title+" · Disordia"},{name:"description",content:c.description}],links:[canonical(path),...alternates(seniorPaths.en,seniorPaths.es,seniorPaths.fr)],scripts:[jsonLd({"@context":"https://schema.org","@type":"CollectionPage",inLanguage:lang,name:c.title,description:c.description,url:SITE_URL+path,mainEntity:{"@type":"ItemList",numberOfItems:list.length,itemListElement:list.map((p,i)=>({"@type":"ListItem",position:i+1,name:p.title,url:SITE_URL+pathFor(lang,p)}))}})]};
}
export function SeniorHub({lang}:{lang:"en"|"es"}){
 const c=copy[lang],es=lang==="es";
 const [filter,setFilter]=useState("all");const [query,setQuery]=useState("");
 const normalise=(s:string)=>s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu,"");
 const list=getItems(lang).filter(p=>(filter==="all"||(filter==="planning"?p.planning:!p.planning))&&normalise(p.title+" "+p.seoTitle+" "+p.dek).includes(normalise(query)));
 return <Shell lang={lang} alternatives={seniorPaths}><section className="mx-auto max-w-6xl px-4 pb-28 pt-12">
 <h1 className="font-display text-4xl sm:text-5xl">{c.title}</h1><p className="mt-4 max-w-3xl text-lg text-muted">{c.description}</p>
 <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-card p-4"><h2 className="font-display text-xl">{c.cta}</h2><a href={c.compare} className="rounded-pill bg-coral px-5 py-3 font-semibold text-coral-ink">{c.button}</a></div>
 <div className="mt-6 rounded-card border border-line bg-card p-4"><label htmlFor="senior-search" className="block text-sm font-semibold">{c.search}</label><input id="senior-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={c.placeholder} className="mt-2 w-full rounded-card border border-line bg-paper p-3"/>
 <div className="mt-4 flex flex-wrap gap-2">{[["all",c.all],["insurance",c.insurance],["planning",c.planning]].map(([k,label])=><button type="button" aria-pressed={filter===k} key={k} onClick={()=>setFilter(k)} className={"rounded-pill px-4 py-2 text-sm font-semibold "+(filter===k?"bg-ink text-paper":"border border-line")}>{label}</button>)}</div></div>
 <p className="my-5 text-sm text-muted" aria-live="polite">{list.length} {c.guides}</p>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map(p=><a href={pathFor(lang,p)} key={p.slug} className="flex flex-col rounded-card border border-line bg-card p-5 hover:border-ink"><p className="text-xs font-semibold uppercase tracking-wide text-coral">{regionLabel(p.region,lang)} · {topicLabel(p.topic,lang)}</p><h2 className="mt-2 font-display text-2xl">{p.title}</h2><p className="mt-2 flex-1 text-sm text-muted">{p.dek}</p><p className="mt-4 text-xs font-semibold">{p.minutes} min · {c.read}</p></a>)}</div>{!list.length&&<p className="rounded-card bg-card p-5">{c.empty}</p>}
 </section><CompareBar lang={lang}/></Shell>;
}
