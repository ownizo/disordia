import {createFileRoute,notFound} from "@tanstack/react-router";
import {productsFr} from "@/lib/posts-fr";
import {FrArticle,FrMissing,articleFrHead} from "@/components/fr-article";
export const Route=createFileRoute("/fr/assurance-voyage/$slug")({
  loader:({params})=>{const post=productsFr.find(p=>p.slug===params.slug);if(!post)throw notFound();return post},
  head:({loaderData})=>articleFrHead(loaderData),
  component:()=> <FrArticle post={Route.useLoaderData()}/>,notFoundComponent:FrMissing,
});
