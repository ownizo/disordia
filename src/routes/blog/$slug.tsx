import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPost } from "@/lib/posts";
import { EditorialGuide } from "@/components/editorial-guide";
import { editorialHead } from "@/lib/editorial";
import { experienceGuide, experienceGuideHead } from "@/lib/experience-editorial";
import { ExperienceGuideView } from "@/components/experience-editorial";
import { CityArticleView } from "@/components/city-guide";
import { cityArticle, cityArticleHead } from "@/lib/city-guides";
import { LiveGuideView } from "@/components/live-guide";
import { liveGuide, liveGuideHead } from "@/lib/live-guides";
import { Shell } from "@/components/shell";
const prefix="/blog/";
export const Route=createFileRoute("/blog/$slug")({
  loader:({params})=>{if(!liveGuide("en",params.slug)&&!cityArticle(params.slug)&&!experienceGuide("en",params.slug)&&!getPost(params.slug))throw notFound();return {path:prefix+params.slug,slug:params.slug};},
  head:({loaderData})=>loaderData?(cityArticleHead(loaderData.slug)??experienceGuideHead("en",loaderData.slug)??liveGuideHead("en",loaderData.slug)??editorialHead(loaderData.path,"en")):{meta:[{name:"robots",content:"noindex"}]},
  component:()=> {const d=Route.useLoaderData();return liveGuide("en",d.slug)?<LiveGuideView lang="en" slug={d.slug}/>:cityArticle(d.slug)?<CityArticleView slug={d.slug}/>:experienceGuide("en",d.slug)?<ExperienceGuideView lang="en" slug={d.slug}/>:<EditorialGuide path={d.path} lang="en"/>;},
  notFoundComponent:()=> <Shell lang="en"><main className="mx-auto max-w-3xl px-4 py-16"><h1 className="font-display text-4xl">Guide not found</h1><a className="article-sales-button mt-5 inline-flex" href="/blog">Return to experience guides</a></main></Shell>,
});
