import {createFileRoute} from "@tanstack/react-router";
import {FrTool,frToolHead} from "@/components/fr-tools";
export const Route=createFileRoute("/fr/simulateur-frais-medicaux")({head:()=>frToolHead("simulateur-frais-medicaux"),component:()=> <FrTool slug="simulateur-frais-medicaux"/>});
