import {createFileRoute,notFound} from "@tanstack/react-router";
import {FrTool,frToolHead} from "@/components/fr-tools";
import {toolsFr} from "@/lib/fr-tools";
import {FrMissing} from "@/components/fr-article";
export const Route=createFileRoute("/fr/outils-voyage/$tool")({loader:({params})=>{if(!toolsFr.some(t=>t.slug===params.tool&&t.slug!=="simulateur-frais-medicaux"))throw notFound();return params.tool},head:({loaderData})=>frToolHead(loaderData??""),component:()=> <FrTool key={Route.useLoaderData()} slug={Route.useLoaderData()}/>,notFoundComponent:FrMissing});
