import {createFileRoute,notFound} from "@tanstack/react-router";
import {Shell} from "@/components/shell";
import {FrMarkdown,FrMissing} from "@/components/fr-article";
import {infoFr} from "@/lib/fr-info";
import {canonical,alternates,pageGraph} from "@/lib/seo";
export const Route=createFileRoute("/fr/$page")({loader:({params})=>{if(!Object.hasOwn(infoFr,params.page))throw notFound();return {slug:params.page,...infoFr[params.page]}},head:({loaderData:p})=>p?{meta:[{title:p.title+" · Disordia"},{name:"description",content:p.description}],links:[canonical("/fr/"+p.slug),...alternates(p.en,undefined,"/fr/"+p.slug)],scripts:[pageGraph("WebPage","/fr/"+p.slug,p.title,p.description,{inLanguage:"fr"})]}:{},component:Info,notFoundComponent:FrMissing});
function Info(){const p=Route.useLoaderData();return <Shell lang="fr" alternatives={p.en?{en:p.en}:undefined}><article className="mx-auto max-w-3xl px-4 py-12"><h1 className="font-display text-4xl sm:text-5xl">{p.title}</h1><p className="mt-4 text-lg text-muted">{p.description}</p><div className="mt-8"><FrMarkdown text={p.body}/></div></article></Shell>}
