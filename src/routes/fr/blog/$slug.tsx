import {createFileRoute,notFound} from "@tanstack/react-router";
import {guidesFr} from "@/lib/posts-fr";
import {FrArticle,FrMissing,articleFrHead} from "@/components/fr-article";
import {experienceGuide,experienceGuideHead} from "@/lib/experience-editorial";
import {ExperienceGuideView} from "@/components/experience-editorial";
export const Route=createFileRoute("/fr/blog/$slug")({
 loader:({params})=>{if(experienceGuide("fr",params.slug))return {slug:params.slug,post:null};const post=guidesFr.find(p=>p.slug===params.slug);if(!post)throw notFound();return {slug:params.slug,post}},
 head:({loaderData})=>loaderData?(experienceGuideHead("fr",loaderData.slug)??articleFrHead(loaderData.post??undefined)):articleFrHead(undefined),
 component:()=>{const d=Route.useLoaderData();return d.post?<FrArticle post={d.post}/>:<ExperienceGuideView lang="fr" slug={d.slug}/>},notFoundComponent:FrMissing,
});
