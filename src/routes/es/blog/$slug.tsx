import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPostEs } from "@/lib/posts-es";
import { EditorialGuide } from "@/components/editorial-guide";
import { editorialHead } from "@/lib/editorial";
import { experienceGuide, experienceGuideHead } from "@/lib/experience-editorial";
import { ExperienceGuideView } from "@/components/experience-editorial";
import { LiveGuideView } from "@/components/live-guide";
import { liveGuide, liveGuideHead } from "@/lib/live-guides";
import { Shell } from "@/components/shell";
const prefix="/es/blog/";
export const Route=createFileRoute("/es/blog/$slug")({
  loader:({params})=>{if(!liveGuide("es",params.slug)&&!experienceGuide("es",params.slug)&&!getPostEs(params.slug))throw notFound();return {path:prefix+params.slug,slug:params.slug};},
  head:({loaderData})=>loaderData?(experienceGuideHead("es",loaderData.slug)??liveGuideHead("es",loaderData.slug)??editorialHead(loaderData.path,"es")):{meta:[{name:"robots",content:"noindex"}]},
  component:()=> {const d=Route.useLoaderData();return liveGuide("es",d.slug)?<LiveGuideView lang="es" slug={d.slug}/>:experienceGuide("es",d.slug)?<ExperienceGuideView lang="es" slug={d.slug}/>:<EditorialGuide path={d.path} lang="es"/>;},
  notFoundComponent:()=> <Shell lang="es"><main className="mx-auto max-w-3xl px-4 py-16"><h1 className="font-display text-4xl">Guía no encontrada</h1><a className="article-sales-button mt-5 inline-flex" href="/es/blog">Volver a las guías de experiencias</a></main></Shell>,
});
