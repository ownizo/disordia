import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPost } from "@/lib/posts";
import { EditorialGuide } from "@/components/editorial-guide";
import { editorialHead } from "@/lib/editorial";
import { Shell } from "@/components/shell";
const prefix="/blog/";
export const Route=createFileRoute("/blog/$slug")({
  loader:({params})=>{if(!getPost(params.slug))throw notFound();return {path:prefix+params.slug};},
  head:({loaderData})=>loaderData?editorialHead(loaderData.path,"en"):{meta:[{name:"robots",content:"noindex"}]},
  component:()=> <EditorialGuide path={Route.useLoaderData().path} lang="en"/>,
  notFoundComponent:()=> <Shell lang="en"><main className="mx-auto max-w-3xl px-4 py-16"><h1 className="font-display text-4xl">Guide not found</h1><a className="article-sales-button mt-5 inline-flex" href="/blog">Return to insurance guides</a></main></Shell>,
});
