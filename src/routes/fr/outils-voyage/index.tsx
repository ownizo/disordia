import {createFileRoute} from "@tanstack/react-router";
import {ToolsIndex} from "@/components/fr-tools";
import {canonical} from "@/lib/seo";
export const Route=createFileRoute("/fr/outils-voyage/")({head:()=>({meta:[{title:"Outils voyage · Disordia"},{name:"description",content:"Budget, assurance, destinations, cartes bancaires et checklists sans jargon."}],links:[canonical("/fr/outils-voyage")]}),component:ToolsIndex});
